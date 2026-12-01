use std::time::{SystemTime, UNIX_EPOCH};

fn main() {
    // The year of the build for the © line in the menu (UTC, civil calendar).
    let days = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs() / 86_400) as i64;
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1_460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let month = (5 * doy + 2) / 153;
    let year = yoe + era * 400 + i64::from(month >= 10);
    println!("cargo:rustc-env=BUILD_YEAR={year}");
    tauri_build::build()
}
