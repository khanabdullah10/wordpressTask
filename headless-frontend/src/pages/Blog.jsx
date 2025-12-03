import React from 'react';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

const GET_POSTS = gql`
  query GetPosts {
    posts(first: 10, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        id
        date
        title
        excerpt
        slug
      }
    }
  }
`;

export default function Blog() {
  const { data, loading, error } = useQuery(GET_POSTS);

  if (loading) {
    return <div>Loading posts...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  const posts = data?.posts?.nodes ?? [];

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Latest articles</h1>
        <p className="page-subtitle">
          These posts are coming from your WordPress backend via the WPGraphQL posts query.
        </p>
      </div>

      <section className="card">
        {posts.length === 0 ? (
          <p className="muted">No posts yet. Create some posts in WordPress.</p>
        ) : (
          <div className="posts-grid">
            {posts.map((post) => (
              <article key={post.id} className="post-card">
                <div className="post-meta">
                  {new Date(post.date).toLocaleDateString()}
                </div>
                <h2
                  className="post-title"
                  dangerouslySetInnerHTML={{ __html: post.title }}
                />
                <div
                  className="post-excerpt"
                  dangerouslySetInnerHTML={{ __html: post.excerpt }}
                />
                <div className="muted code">Slug: {post.slug}</div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
