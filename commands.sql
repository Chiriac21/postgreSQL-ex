CREATE TABLE blogs (
    id SERIAL PRIMARY KEY,
    author text,
    url text NOT NULL,
    title text NOT NULL,
    likes integer DEFAULT 0
    );

INSERT INTO blogs (author, url, title) values ('John Doe', 'www.mybook.com', 'How to C#');
INSERT INTO blogs (author, url, title) values ('Kevin', 'www.newbook.com', 'How to .NET');