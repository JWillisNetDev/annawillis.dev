---
name: create-issue
description: Creates clear, actionable GitHub issues from feature notes, bug reports, or text summaries, with every issue body written in ASD-STE100 Simplified Technical English.
---

# Create GitHub Issues

Use this skill when the user asks to create, file, or generate GitHub issues.

## Workflow

1. Analyze the request or notes. Split work into separate issues only when each item can be acted on and completed independently. Keep dependent steps together.
2. Check for an existing issue for each work item with `search_issues`. Do not create a duplicate. Report any matching issue instead.
3. Check for a repository issue template. Preserve its structure and fill its relevant fields. Include acceptance criteria and apply the language requirement to all prose in the body, including template fields. If no template exists, use the body format below.
4. Draft each issue body, then check the complete body against the mandatory language requirement. Revise any text that does not comply. Do not create the issue until the body passes this check.
5. Create an issue for each work item that is not already tracked with `create_issue`.
6. Report the created issue links and any matching issues that were not created.

## Issue Content

- **Title:** Use a concise, actionable task name.
- **Body:** State the problem or requested outcome, then add acceptance criteria as Markdown checkboxes.
- **Labels:** Apply suitable existing labels, such as `bug`, `feature`, or `chore`. Do not invent labels.

Use this body format when no repository template applies:

```markdown
## Summary
Describe the problem or requested outcome.

## Acceptance criteria
- [ ] Describe a result that can be checked.
```

## Mandatory Language Requirement

Every issue body MUST use ASD-STE100 Simplified Technical English. This rule is mandatory and must never be broken for an issue description. Rewrite the source notes as needed before creating the issue.

- Use short, direct sentences and active voice.
- Use one clear instruction or fact in each sentence.
- Use approved ASD-STE100 words and meanings where applicable.
- Use the same term for the same item throughout the body.
- Avoid idioms, vague wording, unnecessary jargon, and ambiguous pronouns.
- Keep each acceptance criterion specific and verifiable.

Example:

- Avoid: “The login page gets weird after you update your details.”
- Use: “After a user updates the account details, the login page displays an error.”
