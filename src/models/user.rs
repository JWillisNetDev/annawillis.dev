use laravel::auth::{Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{Changes, Draft, Faker, Hooks, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model(hooks)]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    #[default]
    pub is_admin: bool,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Hooks for User {
    async fn creating(user: &mut Draft<Self>) -> laravel::Result<()> {
        if let Some(email) = user.get(User::email).cloned() {
            user.set(User::email, Self::normalize_email(&email));
        }

        Ok(())
    }

    async fn updating(&mut self, _changes: &Changes<Self>) -> laravel::Result<()> {
        self.email = Self::normalize_email(&self.email);

        Ok(())
    }
}

impl User {
    pub fn normalize_email(email: &str) -> String {
        email.to_lowercase()
    }

    pub async fn find_by_email(email: &str) -> laravel::Result<Option<Self>> {
        let email = Self::normalize_email(email);
        User::first_where(User::email.eq(email)).await
    }
}

pub struct AdminPolicy;

#[policy]
impl AdminPolicy {
    pub fn view_dashboard(user: &User) -> bool {
        user.is_admin
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            is_admin: false,
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
