import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

async function main() {
  const { error: profileError } = await supabase.from("school_profile").upsert(
    {
      name: "SEKOLAH DASAR NEGERI 4 WONOCOLO",
      short_name: "SDN 4 WONOCOLO",
      address:
        "Jl. Raya St. No.7 No 321, Wonocolo, Kec. Taman, Kabupaten Sidoarjo, Jawa Timur 61257",
      principal_name: "Dheni Oktareni, S.Pd.SD",
      total_students: 180,
      total_teachers: 47,
      total_staff: 4,
    },
    { onConflict: "short_name" },
  );

  if (profileError) {
    console.error("Failed to seed school_profile:", profileError.message);
    process.exit(1);
  }

  const facilities = [
    { name: "Lapangan Upacara", category: "umum", quantity: 1, is_highlighted: true },
    { name: "Lapangan Sepak Bola", category: "umum", quantity: 1, is_highlighted: true },
    { name: "Lapangan Voli", category: "umum", quantity: 1, is_highlighted: true },
    { name: "Ruang Kelas", category: "umum", quantity: 6, is_highlighted: true },
    { name: "Ruang Komputer", category: "umum", quantity: 1, is_highlighted: true },
    { name: "Ruang Guru", category: "umum", quantity: 1, is_highlighted: true },
    { name: "Kamar Mandi Siswa", category: "umum", quantity: 4, is_highlighted: false },
    { name: "Kamar Mandi Guru & Staff", category: "umum", quantity: 2, is_highlighted: false },
    { name: "Proyektor dan Screen Projection", category: "kelas", quantity: 6, is_highlighted: false },
    { name: "Kipas Angin (2 unit/kelas)", category: "kelas", quantity: 12, is_highlighted: false },
    { name: "Papan Tulis & Kelengkapan KBM", category: "kelas", quantity: 6, is_highlighted: false },
    { name: "Mading Kelas", category: "kelas", quantity: 6, is_highlighted: false },
    { name: "Meja & Kursi Guru", category: "kelas", quantity: 6, is_highlighted: false },
    { name: "Meja & Kursi Siswa", category: "kelas", quantity: 180, is_highlighted: false },
  ];

  const { error: facilitiesError } = await supabase
    .from("facilities")
    .upsert(facilities, { onConflict: "name" });

  if (facilitiesError) {
    console.error("Failed to seed facilities:", facilitiesError.message);
    process.exit(1);
  }

  console.log("Seed complete: school_profile + facilities");
}

main();
