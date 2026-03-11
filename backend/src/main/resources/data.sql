-- Seed data: only insert if users table is empty
INSERT INTO users (email, password_hash, display_name, role, created_at)
SELECT 'admin@example.com', '$2a$10$DisbekmqCEaQdsDseoZF6uQpiNTp2E0LQq8ZovSuIIdApixGeTcHG', 'Admin User', 'ADMIN', NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@example.com');

INSERT INTO users (email, password_hash, display_name, role, created_at)
SELECT 'alice@example.com', '$2a$10$DisbekmqCEaQdsDseoZF6uQpiNTp2E0LQq8ZovSuIIdApixGeTcHG', 'Alice Developer', 'USER', NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'alice@example.com');

INSERT INTO users (email, password_hash, display_name, role, created_at)
SELECT 'bob@example.com', '$2a$10$DisbekmqCEaQdsDseoZF6uQpiNTp2E0LQq8ZovSuIIdApixGeTcHG', 'Bob Tester', 'USER', NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'bob@example.com');

-- Tags
INSERT INTO tags (name) SELECT 'bug' WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = 'bug');
INSERT INTO tags (name) SELECT 'feature' WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = 'feature');
INSERT INTO tags (name) SELECT 'enhancement' WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = 'enhancement');
INSERT INTO tags (name) SELECT 'documentation' WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = 'documentation');
INSERT INTO tags (name) SELECT 'urgent' WHERE NOT EXISTS (SELECT 1 FROM tags WHERE name = 'urgent');

-- Projects
INSERT INTO projects (name, owner_id, created_at)
SELECT 'Issue Tracker', (SELECT id FROM users WHERE email = 'admin@example.com'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Issue Tracker');

INSERT INTO projects (name, owner_id, created_at)
SELECT 'E-Commerce Platform', (SELECT id FROM users WHERE email = 'alice@example.com'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE name = 'E-Commerce Platform');

-- Issues for "Issue Tracker" project
INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Set up CI/CD pipeline', 'Configure GitHub Actions for automated testing and deployment', 'OPEN', 'HIGH',
       (SELECT id FROM projects WHERE name = 'Issue Tracker'),
       (SELECT id FROM users WHERE email = 'alice@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Set up CI/CD pipeline');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Add user authentication', 'Implement JWT-based login and signup', 'IN_PROGRESS', 'CRITICAL',
       (SELECT id FROM projects WHERE name = 'Issue Tracker'),
       (SELECT id FROM users WHERE email = 'admin@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Add user authentication');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Write unit tests for services', 'Cover ProjectService and IssueService with unit tests', 'OPEN', 'MEDIUM',
       (SELECT id FROM projects WHERE name = 'Issue Tracker'),
       (SELECT id FROM users WHERE email = 'bob@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Write unit tests for services');

INSERT INTO issues (title, description, status, priority, project_id, created_at, updated_at)
SELECT 'Design landing page', 'Create wireframes and implement the main landing page', 'CLOSED', 'LOW',
       (SELECT id FROM projects WHERE name = 'Issue Tracker'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Design landing page');

-- Issues for "E-Commerce Platform" project
INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Payment gateway integration', 'Integrate Stripe API for credit card and digital wallet payments', 'IN_PROGRESS', 'CRITICAL',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'alice@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Payment gateway integration');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Shopping cart loses items on refresh', 'Users report cart contents disappear after page reload. Cart state not persisted to backend.', 'OPEN', 'CRITICAL',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'bob@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Shopping cart loses items on refresh');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Product search returns wrong results', 'Full-text search matches partial words incorrectly, e.g. searching "table" returns "vegetable"', 'OPEN', 'HIGH',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'alice@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Product search returns wrong results');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Add product image gallery', 'Support multiple images per product with zoom and carousel on the product detail page', 'OPEN', 'HIGH',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'admin@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Add product image gallery');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Implement order tracking page', 'Users need to see real-time order status updates with shipping info and estimated delivery', 'IN_PROGRESS', 'HIGH',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'bob@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Implement order tracking page');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Add product review and ratings', 'Allow customers to leave star ratings and text reviews on purchased products', 'OPEN', 'MEDIUM',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'alice@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Add product review and ratings');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Inventory count not updating after purchase', 'Stock quantity stays the same after an order is placed, allowing overselling', 'IN_PROGRESS', 'MEDIUM',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'admin@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Inventory count not updating after purchase');

INSERT INTO issues (title, description, status, priority, project_id, created_at, updated_at)
SELECT 'Email notifications for order status', 'Send transactional emails when order is confirmed, shipped, and delivered', 'OPEN', 'MEDIUM',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Email notifications for order status');

INSERT INTO issues (title, description, status, priority, project_id, assignee_id, created_at, updated_at)
SELECT 'Add breadcrumb navigation', 'Add breadcrumb trail on category and product pages for easier navigation', 'CLOSED', 'LOW',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'),
       (SELECT id FROM users WHERE email = 'bob@example.com'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Add breadcrumb navigation');

INSERT INTO issues (title, description, status, priority, project_id, created_at, updated_at)
SELECT 'Update footer links and copyright year', 'Footer still shows 2024 and has broken links to the old privacy policy page', 'CLOSED', 'LOW',
       (SELECT id FROM projects WHERE name = 'E-Commerce Platform'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Update footer links and copyright year');

-- Issue tags for E-Commerce Platform issues
INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Payment gateway integration'), (SELECT id FROM tags WHERE name = 'feature')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Payment gateway integration') AND tag_id = (SELECT id FROM tags WHERE name = 'feature'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Payment gateway integration'), (SELECT id FROM tags WHERE name = 'urgent')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Payment gateway integration') AND tag_id = (SELECT id FROM tags WHERE name = 'urgent'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Shopping cart loses items on refresh'), (SELECT id FROM tags WHERE name = 'bug')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Shopping cart loses items on refresh') AND tag_id = (SELECT id FROM tags WHERE name = 'bug'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Shopping cart loses items on refresh'), (SELECT id FROM tags WHERE name = 'urgent')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Shopping cart loses items on refresh') AND tag_id = (SELECT id FROM tags WHERE name = 'urgent'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Product search returns wrong results'), (SELECT id FROM tags WHERE name = 'bug')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Product search returns wrong results') AND tag_id = (SELECT id FROM tags WHERE name = 'bug'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Add product image gallery'), (SELECT id FROM tags WHERE name = 'feature')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Add product image gallery') AND tag_id = (SELECT id FROM tags WHERE name = 'feature'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Add product image gallery'), (SELECT id FROM tags WHERE name = 'enhancement')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Add product image gallery') AND tag_id = (SELECT id FROM tags WHERE name = 'enhancement'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Implement order tracking page'), (SELECT id FROM tags WHERE name = 'feature')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Implement order tracking page') AND tag_id = (SELECT id FROM tags WHERE name = 'feature'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Add product review and ratings'), (SELECT id FROM tags WHERE name = 'feature')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Add product review and ratings') AND tag_id = (SELECT id FROM tags WHERE name = 'feature'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Inventory count not updating after purchase'), (SELECT id FROM tags WHERE name = 'bug')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Inventory count not updating after purchase') AND tag_id = (SELECT id FROM tags WHERE name = 'bug'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Email notifications for order status'), (SELECT id FROM tags WHERE name = 'feature')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Email notifications for order status') AND tag_id = (SELECT id FROM tags WHERE name = 'feature'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Add breadcrumb navigation'), (SELECT id FROM tags WHERE name = 'enhancement')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Add breadcrumb navigation') AND tag_id = (SELECT id FROM tags WHERE name = 'enhancement'));

INSERT INTO issue_tags (issue_id, tag_id)
SELECT (SELECT id FROM issues WHERE title = 'Update footer links and copyright year'), (SELECT id FROM tags WHERE name = 'documentation')
WHERE NOT EXISTS (SELECT 1 FROM issue_tags WHERE issue_id = (SELECT id FROM issues WHERE title = 'Update footer links and copyright year') AND tag_id = (SELECT id FROM tags WHERE name = 'documentation'));
