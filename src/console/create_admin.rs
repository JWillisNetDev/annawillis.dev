use laravel::console::{Console, command};
use laravel::model::create;
use laravel::str;

use crate::models::User;

/// Create an administrator account with a generated password.
#[command("admin:create")]
pub async fn create_admin(name: String, email: String, console: &mut Console) -> laravel::Result<()> {
    if User::first_where(User::email.eq(&email)).await?.is_some() {
        return Err(std::io::Error::other(format!("A user with email `{email}` already exists.")).into());
    }

    let password = str::password(16);

    create!(User {
        name: &name,
        email: &email,
        is_admin: true,
        email_verified_at: laravel::now(),
        password: &password,
    })
    .await?;

    console.success(format!("Administrator account created for {email}."));
    console.line(format!("Generated password: {password}"));

    Ok(())
}
