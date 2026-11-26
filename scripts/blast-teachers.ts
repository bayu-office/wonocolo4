import "dotenv/config";
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { createClient } from "@supabase/supabase-js";

interface TeacherRow {
  NIP: string;
  "Nama Lengkap": string;
  "Kategori (guru/staff)": string;
  Jabatan: string;
  "Mata Pelajaran": string;
  "URL Foto": string;
  "Urutan Tampil": string;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

const csvPath = process.argv[2];

if (!csvPath) {
  console.error("Usage: npx tsx scripts/blast-teachers.ts <path-to-csv>");
  process.exit(1);
}

function clean(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function main() {
  const raw = readFileSync(csvPath, "utf-8");
  const rows = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as TeacherRow[];

  const records = rows.map((row) => {
    const categoryRaw = clean(row["Kategori (guru/staff)"])?.toLowerCase() ?? "";
    const category =
      categoryRaw === "staff"
        ? "staff"
        : categoryRaw === "kepala_sekolah"
          ? "kepala_sekolah"
          : "guru";

    return {
      category,
      full_name: clean(row["Nama Lengkap"]) ?? "",
      nip: clean(row.NIP),
      position: clean(row.Jabatan) ?? "",
      subject: clean(row["Mata Pelajaran"]),
      photo_url: clean(row["URL Foto"]),
      display_order: Number(clean(row["Urutan Tampil"]) ?? 999),
      is_active: true,
    };
  }).filter((r) => r.full_name.length > 0 && r.position.length > 0);

  if (records.length === 0) {
    console.error("No valid rows found in CSV.");
    process.exit(1);
  }

  const { error } = await supabase
    .from("teachers_staff")
    .upsert(records, { onConflict: "nip" });

  if (error) {
    console.error("Bulk upsert failed:", error.message);
    process.exit(1);
  }

  console.log(`Blasted ${records.length} teachers/staff.`);
}

main();
