use laravel::console::{Console, command};

use crate::models::Post;

/// Create generated blog posts.
#[command("blog:seed-posts")]
pub async fn seed_posts(
    /// The number of posts to create.
    #[arg(short, long, default_value_t = 1)]
    count: usize,
    console: &mut Console,
) -> laravel::Result<()> {
    Post::factory().count(count).create().await?;

    console.success(format!("Created {count} blog post(s)."));

    Ok(())
}
