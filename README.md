# The Personal Website of Anna Willis

## About Me
I am Anna Willis. I've been programming computers since I was 11 and I am now a software developer with over 5 years of experience in the industry working to move to Seattle, WA. My main language and tech stack is .NET using C#, and I have a big interest in Rust.

For work, you'll catch me writing in Go, React, PHP, and Angular working with PostgreSQL and NATS for major infrastructure. I use agentic AI extensively in my career to expedite my programming workflows, but I also recognize the art in programming and systems design so sometimes I challenge myself by limiting my AI usage.

What interests me most in life is writing, cooking, running, and my cat named Belle. I'm engaged to the love of my life and have been since Halloween of 2026. It isn't uncommon to find me playing video games or working on programming side projects in my free time.

Please, feel free to visit my personal website for more information about me!

## Tech Stack
This project uses the default Laravel framework and tooling with Rust as the backend language, React as the frontend, and PostgreSQL (+ SQLite for local) as the database flavor.

## Blog Content and MDX
Blog posts use MDX in the `Post.content` field. The shared React `MdxRenderer` component is used to render the MDX content into HTML.

The renderer uses `@mdx-js/mdx` and `@mdx-js/react` to evaluate and render React content in the browser. It maps headings, paragraphs, links, lists, blockquotes, code blocks, and horizontal rules to the site's styled components.

MDX is capable of executing JavaScript expressions and components. For this reason, post content should be trusted administrator-authored content. The public post page at `/blog/{post}` uses the same renderer as the preview, so do not expose arbitrary MDX submission to untrusted users.

## Common Commands

### `laravel dev`
Spin up the Rust backend and React dev-server (with HMR)

### `laravel migrate`
Run all SQL migrations from the `database/migrations` directory. If no database exists, you'll get an option to create one.

### `laravel make:migration {title}`
Create a new migration with the migration's title set as an argument provided to the command.

### `laravel route:list`
List all registered routes.

### `laravel list`
List available commands to use with the laravel CLI tool.