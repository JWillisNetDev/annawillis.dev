use laravel::console::{Console, command};
use laravel::model::update;
use laravel::str;

use crate::models::User;

/// Reset a user's password to a generated password.
#[command("admin:reset-password")]
pub async fn reset_password(
    #[arg(short, long, value_name = "EMAIL")] email: Option<String>,
    console: &mut Console,
) -> laravel::Result<()> {
    let email = match email {
        Some(email) => email,
        None => console.ask("Which user's email address?").required(true).await?,
    };
    let mut user = User::first_where(User::email.eq(&email))
        .await?
        .ok_or_else(|| std::io::Error::other(format!("No user found with email `{email}`.")))?;
    let password = str::password(16);

    update!(user { password: &password }).await?;

    console.success(format!("Password reset for {email}."));
    console.line(format!("Generated password: {password}"));

    Ok(())
}
