import React, { useState } from 'react';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';

const GET_CONTACT_PAGE = gql`
  query GetContactPage {
    pageBy(uri: "contact") {
      title
      content
    }
  }
`;

const SUBMIT_CONTACT = gql`
  mutation SubmitContact($input: SubmitContactInput!) {
    submitContact(input: $input) {
      success
      message
    }
  }
`;

export default function Contact() {
  const { data, loading, error } = useQuery(GET_CONTACT_PAGE);
  const [submitContact] = useMutation(SUBMIT_CONTACT);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      await submitContact({
        variables: {
          input: {
            name: formState.name,
            email: formState.email,
            message: formState.message,
          },
        },
      });
      setStatus('success');
      setFormState({ name: '', email: '', message: '' });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const contactPage = data?.pageBy;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{contactPage?.title || 'Contact us'}</h1>
        <p className="page-subtitle">
          The text for this page lives in WordPress, while the form is powered by React.
        </p>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        {loading && <div>Loading content...</div>}
        {error && <div>Error loading content: {error.message}</div>}
        {!loading && !error && contactPage?.content && (
          <div
            className="wp-content"
            dangerouslySetInnerHTML={{ __html: contactPage.content }}
          />
        )}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Send us a message</h2>
        <form className="form" onSubmit={onSubmit}>
          <div className="form-row">
            <label className="form-label" htmlFor="name">
              Name
            </label>
            <input
              className="input"
              id="name"
              name="name"
              type="text"
              value={formState.name}
              onChange={onChange}
              required
              placeholder="Jane Doe"
            />
          </div>

          <div className="form-row">
            <label className="form-label" htmlFor="email">
              Email
            </label>
            <input
              className="input"
              id="email"
              name="email"
              type="email"
              value={formState.email}
              onChange={onChange}
              required
              placeholder="you@example.com"
            />
          </div>

          <div className="form-row">
            <label className="form-label" htmlFor="message">
              Message
            </label>
            <textarea
              className="textarea"
              id="message"
              name="message"
              value={formState.message}
              onChange={onChange}
              required
              placeholder="Tell us how we can help..."
            />
          </div>

          <button
            className="button"
            type="submit"
            disabled={status === 'submitting'}
          >
            {status === 'submitting' ? 'Sending…' : 'Send message'}
          </button>

          {status === 'success' && (
            <p className="muted">Thanks! Your message has been sent (simulated).</p>
          )}
          {status === 'error' && (
            <p className="muted">Something went wrong. Please try again.</p>
          )}
        </form>
      </section>
    </div>
  );
}
