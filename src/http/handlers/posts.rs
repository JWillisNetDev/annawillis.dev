use laravel::inertia::{self, Page, props};

use crate::models::Post;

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
