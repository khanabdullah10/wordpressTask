import React from 'react';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

const GET_HOME_PAGE = gql`
  query GetHomePage {
    pageBy(uri: "home") {
      title
      content
    }
  }
`;

export default function Home() {
  const { data, loading, error } = useQuery(GET_HOME_PAGE);

  if (loading) {
    return <div>Loading home...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  const page = data?.pageBy;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">
          {page?.title || 'Welcome to my headless WordPress site'}
        </h1>
        <p className="page-subtitle">
          This home page content is managed in WordPress and fetched via WPGraphQL.
        </p>
      </div>

      <section className="card home-hero">
        {page?.content ? (
          <div
            className="wp-content home-hero__content"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        ) : (
          <p className="muted home-hero__empty">
            You haven&apos;t added content to the &quot;Home&quot; page in WordPress yet.
          </p>
        )}
      </section>

      <section className="card card--soft">
        <h2 style={{ marginTop: 0 }}>Headless, but fully editable</h2>
        <p>
          Every word on this site comes from your WordPress dashboard. Update pages
          and posts there, and this React front end will update automatically through
          GraphQL – no redeploy required.
        </p>
        <p className="muted">
          Tip: try editing your <span className="code">Home</span> and{' '}
          <span className="code">Contact</span> pages in WordPress to see the changes
          reflected here.
        </p>
      </section>
    </div>
  );
}
