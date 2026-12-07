-- DEMONSTRATION MATERIAL: sample SQL created to show how the portal works.
-- SQL Fundamentals (tables use made-up course data only)

CREATE TABLE course (
    course_id   INTEGER PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    credits     INTEGER      NOT NULL
);

CREATE TABLE offering (
    offering_id INTEGER PRIMARY KEY,
    course_id   INTEGER REFERENCES course(course_id),
    semester    VARCHAR(4)
);

INSERT INTO course VALUES (1, 'Artificial Intelligence', 4);
INSERT INTO course VALUES (2, 'Database Management Systems', 4);
INSERT INTO offering VALUES (10, 1, 'S5');
INSERT INTO offering VALUES (11, 2, 'S5');

-- Select with a filter
SELECT title, credits FROM course WHERE credits >= 4 ORDER BY title;

-- Join
SELECT c.title, o.semester
FROM course c JOIN offering o ON o.course_id = c.course_id;

-- Aggregate
SELECT semester, COUNT(*) AS offerings FROM offering GROUP BY semester;
