use laravel::auth::Auth;
use laravel::auth::Authenticated;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{AdminPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct ChangePassword {
    #[serde(alias = "old_password")]
    #[validate(required, current_password)]
    current_password: Password,
    #[serde(alias = "new_password")]
    #[validate(required, password, confirmed)]
    password: Password,
    #[serde(alias = "verify_new_password")]
    password_confirmation: Password,
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    Ok(inertia::render("Admin/Index", props! { "name" => &user.name }).encrypt_history(true))
}

pub async fn reset_password(auth: Auth<User>, Valid(form): Valid<ChangePassword>) -> laravel::Result<Redirect> {
    auth.authorize(AdminPolicy::view_dashboard, ()).await?;
    auth.update_password(&form.password).await?;

    Ok(Redirect::to("/admin"))
}
