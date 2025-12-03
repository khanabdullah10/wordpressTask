import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client/core';

// Use a relative path so Vite dev server can proxy to the real WordPress URL.
// InfinityFree free plan is HTTP only, so the origin will be http://task-wp.infinityfreeapp.com
const httpLink = new HttpLink({
  uri: '/graphql',
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export default client;


