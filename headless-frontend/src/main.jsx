import React from 'react';
import ReactDOM from 'react-dom/client';
import { ApolloProvider } from '@apollo/client/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import client from './apolloClient';
import './index.css';

// Use basename only in production (InfinityFree under /react), not in dev
const basename = import.meta.env.DEV ? '/' : '/react';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </ApolloProvider>
  </React.StrictMode>,
);