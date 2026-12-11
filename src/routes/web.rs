use laravel::auth::Authenticate;
use laravel::http::middleware::PreventRequestForgery;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::admin;

pub fn routes(route: &mut Router) {
    route.inertia("/", "Welcome");
    route.get("/admin/login", admin::show_login);
    route
        .post("/admin/login", admin::login)
        .middleware(Throttle::per_minute(5).bucket("admin-login"));
    route.get("/admin", admin::show).middleware(Authenticate);
    route.post("/admin/logout", admin::logout).middleware(Authenticate);
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
