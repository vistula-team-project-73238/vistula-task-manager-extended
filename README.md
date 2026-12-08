# Vistula Task Manager Extended

**Student ID:** 73238

**Live application:** https://vistula-team-project-73238.github.io/vistula-task-manager-extended/

**Statistics page:** https://vistula-team-project-73238.github.io/vistula-task-manager-extended/statistics.html

**App info (JSON):** https://vistula-team-project-73238.github.io/vistula-task-manager-extended/info.json

## Description
A task manager built with HTML, CSS and JavaScript, hosted on GitHub Pages. Data is stored in Supabase (PostgreSQL) and accessed through the Supabase REST API. Tasks can be created, edited, completed, deleted, assigned to categories, and filtered by category and completion status.

## Database structure
The SQL is in `database.sql`.

**categories**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, auto-generated |
| name | TEXT | Required |

**tasks**
| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, auto-generated |
| title | TEXT | Required |
| description | TEXT | Optional |
| completed | BOOLEAN | Default false |
| category_id | BIGINT | Foreign key referencing categories.id |

## Relationship between tasks and categories
One-to-many: each task belongs to one category through `tasks.category_id`, which references `categories.id`. A category can contain many tasks.

## Example REST API requests
Base URL: `https://ojgbwddwotnxcfcioasj.supabase.co/rest/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?select=*` | All categories |
| POST | `/categories` | Create a category |
| GET | `/tasks?select=*,categories(name)` | Tasks with category names |
| GET | `/tasks?category_id=eq.1` | Tasks in category 1 |
| GET | `/tasks?completed=eq.false` | Incomplete tasks |
| PATCH | `/tasks?id=eq.1` | Update a task, including its category |

Requests send the public publishable key in the `apikey` header. Row Level Security is enabled on both tables.

## Pull Requests
- Partner's statistics page (merged into this repo): PASTE_LINK_HERE
- My equivalent statistics page (merged into partner's repo): PASTE_LINK_HERE