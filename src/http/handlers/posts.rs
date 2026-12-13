use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{AdminPolicy, Post, User};

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct StorePost {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required, max_length(1000))]
    pub blurb: String,
    #[validate(required)]
    pub content: String,
}

#[derive(serde::Serialize)]
struct PostSummary {
    id: i64,
    title: String,
    blurb: String,
    created_at: laravel::time::Timestamp,
    updated_at: laravel::time::Timestamp,
}

pub async fn index() -> laravel::Result<Page> {
    let posts = Post::query()
        .order_by(Post::created_at.desc())
        .order_by(Post::id.desc())
        .paginate(10)
        .await?
        .map(|post| PostSummary {
            id: post.id,
            title: post.title,
            blurb: post.blurb,
            created_at: post.created_at,
            updated_at: post.updated_at,
        });

    Ok(inertia::render("Blog", props! { posts }))
}

pub async fn show(post: Post) -> Page {
    inertia::render("Blog/Show", props! { post })
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    Ok(inertia::render("Admin/CreatePost", props! {}))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StorePost>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;
    let slug = Post::slugify(&form.title);

    if Post::slug_base(&form.title).is_empty() {
        invalid!(title => "The title must produce a valid slug.");
    }

    create!(Post {
        title: form.title,
        slug,
        blurb: form.blurb,
        content: form.content,
    })
    .await?;

    Ok(Redirect::to("/admin/blog").with("status", "Blog post created"))
}
