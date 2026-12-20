use laravel::auth::Authenticate;
use laravel::http::middleware::PreventRequestForgery;
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{admin, admin_sessions, portfolio, posts};

pub fn routes(route: &mut Router) {
    route.inertia("/", "Welcome");
    route.get("/blog", posts::index);
    route.get("/blog/{post}", posts::show);
    route.get("/portfolio", portfolio::index);
    route.get("/admin/login", admin_sessions::create);
    route
        .post("/admin/login", admin_sessions::login)
        .middleware(Throttle::per_minute(5).bucket("admin-login"));
    route.get("/admin", admin::show).middleware(Authenticate);
    route
        .post("/admin/logout", admin_sessions::logout)
        .middleware(Authenticate);
    route.get("/admin/blog", posts::create).middleware(Authenticate);
    route.post("/admin/blog", posts::store).middleware(Authenticate);
    route
        .get("/admin/portfolio", portfolio::admin_index)
        .middleware(Authenticate);
    route
        .put("/admin/portfolio", portfolio::update)
        .middleware(Authenticate);
    route
        .inertia("/admin/reset-password", "Admin/ResetPassword")
        .middleware(Authenticate);
    route
        .post("/admin/reset-password", admin::reset_password)
        .middleware(Throttle::per_minute(5).bucket("admin-password-reset"));
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
