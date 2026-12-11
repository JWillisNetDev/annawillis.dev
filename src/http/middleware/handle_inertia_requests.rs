use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let authenticated = request.authenticated().await?;
        let is_admin = request.user::<User>().await?.is_some_and(|user| user.is_admin);

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            authenticated,
            is_admin,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
