mod create_admin;
mod inspire;
mod reset_password;
mod seed_posts;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
}
