## Headless WordPress + React (InfinityFree + WPGraphQL)

This project is a **headless WordPress** setup:

- **Backend**: WordPress on **InfinityFree**, using **WPGraphQL**
- **Frontend**: React (Vite) app (`headless-frontend`)
- **Data flow**:
  - React → Apollo Client → `/graphql` → WPGraphQL → WordPress DB
  - Contact form → GraphQL **mutation** → custom plugin → stores messages in WP

The React app is deployed under `/react` on the same InfinityFree site as WordPress so that everything shares **one origin** (no CORS issues).

---

## 1. WordPress Backend on InfinityFree

### 1.1. Install WordPress

1. Create an account at `https://infinityfree.net`.
2. Create a **hosting account** and note the free subdomain, e.g. `http://task-wp.infinityfreeapp.com/`.
3. From the control panel, open **Softaculous Apps Installer** (or similar) and install **WordPress** into `htdocs/`.

You now have:

- `http://task-wp.infinityfreeapp.com/wp-admin` – WordPress admin  
- `http://task-wp.infinityfreeapp.com/` – (unused) WordPress frontend

### 1.2. Basic configuration

- In `wp-admin` → **Settings → Permalinks** → choose **Post name** → Save.
- (Optional) In **Settings → Reading**, set a static **Home** page once you have created it.

### 1.3. Install WPGraphQL

1. Go to **Plugins → Add New**.
2. Search for **WPGraphQL**, install and **Activate** it.
3. Test the endpoint by opening:

   `http://task-wp.infinityfreeapp.com/graphql`

   You should see a JSON error like:

  
   {"errors":[{"message":"GraphQL Request must include at least one ..."}]}
      This means `/graphql` is working.

### 1.4. Create basic content

In `wp-admin`:

- **Pages**:
  - `Home` page with slug `home`.
  - `Contact` page with slug `contact`.
- **Posts**:
  - Use the default **Hello world!** or create more posts.

The React app uses:

- `pageBy(uri: "home")` for the Home page.  
- `pageBy(uri: "contact")` for Contact.  
- `posts` query for the Blog page.

---

## 2. Custom GraphQL Mutation for Contact Form

We add a small plugin that defines a **GraphQL mutation** to store contact form submissions as a custom post type.

### 2.1. Create the plugin

In InfinityFree’s File Manager:

1. Navigate to `htdocs/wp-content/plugins/`.
2. Create folder: `headless-contact-graphql`.
3. Inside it, create `headless-contact-graphql.php`.

Paste this:

<?php
/**
 * Plugin Name: Headless Contact (GraphQL)
 * Description: Stores contact form submissions via WPGraphQL mutation.
 * Version: 1.0.0
 */
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
add_action( 'init', function () {
  register_post_type( 'contact_message', array(
    'label'        => 'Contact Messages',
    'public'       => false,
    'show_ui'      => true,
    'show_in_menu' => true,
    'supports'     => array( 'title', 'editor', 'custom-fields' ),
  ) );
} );
add_action( 'graphql_register_types', function () {
  register_graphql_input_type( 'SubmitContactInput', array(
    'description' => 'Fields for submitting a contact message.',
    'fields'      => array(
      'name'    => array( 'type' => 'String' ),
      'email'   => array( 'type' => 'String' ),
      'message' => array( 'type' => 'String' ),
    ),
  ) );
  register_graphql_object_type( 'SubmitContactPayload', array(
    'description' => 'Result of contact submission.',
    'fields'      => array(
      'success' => array( 'type' => 'Boolean' ),
      'message' => array( 'type' => 'String' ),
    ),
  ) );
  register_graphql_mutation( 'submitContact', array(
    'inputFields'         => array(
      'name'    => array( 'type' => 'String' ),
      'email'   => array( 'type' => 'String' ),
      'message' => array( 'type' => 'String' ),
    ),
    'outputFields'        => array(
      'success' => array(
        'type'    => 'Boolean',
        'resolve' => function ( $payload ) {
          return $payload['success'] ?? false;
        },
      ),
      'message' => array(
        'type'    => 'String',
        'resolve' => function ( $payload ) {
          return $payload['message'] ?? '';
        },
      ),
    ),
    'mutateAndGetPayload' => function ( $input ) {
      $name    = sanitize_text_field( $input['name'] ?? '' );
      $email   = sanitize_email( $input['email'] ?? '' );
      $message = wp_kses_post( $input['message'] ?? '' );
      if ( empty( $name ) || empty( $email ) || empty( $message ) ) {
        return array(
          'success' => false,
          'message' => 'Missing required fields.',
        );
      }
      $post_id = wp_insert_post( array(
        'post_type'   => 'contact_message',
        'post_title'  => sprintf( 'Message from %s (%s)', $name, $email ),
        'post_status' => 'publish',
        'post_content'=> $message,
        'meta_input'  => array(
          'hc_name'  => $name,
          'hc_email' => $email,
        ),
      ) );
      if ( is_wp_error( $post_id ) ) {
        return array(
          'success' => false,
          'message' => 'Could not save message.',
        );
      }
      return array(
        'success' => true,
        'message' => 'Message received.',
      );
    },
  ) );
} );Then, in `wp-admin → Plugins`, activate **Headless Contact (GraphQL)**.

You’ll now see a **Contact Messages** menu item where each submission is stored.

You can also test the mutation in GraphiQL:

mutation TestContact {
  submitContact(
    input: { name: "Test", email: "test@example.com", message: "Hello" }
  ) {
    success
    message
  }
}---

## 3. React Frontend (Vite + Apollo)

### 3.1. Install and run locally

cd headless-frontend
npm install
npm run devOpen `http://localhost:5173/`.

### 3.2. Apollo Client configuration

`src/apolloClient.js`:

import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client/core';

const httpLink = new HttpLink({
  uri: '/graphql',
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export default client;### 3.3. App bootstrap and routing

`src/main.jsx`:

import React from 'react';
import ReactDOM from 'react-dom/client';
import { ApolloProvider } from '@apollo/client/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import client from './apolloClient';
import './index.css';

const basename = import.meta.env.DEV ? '/' : '/react';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </ApolloProvider>
  </React.StrictMode>,
);`src/App.jsx` sets up the shell (header, nav, footer) and routes for:

- `/` → `Home`
- `/blog` → `Blog`
- `/contact` → `Contact`

### 3.4. Pages and GraphQL

- **Home (`src/pages/home.jsx`)**  
  Uses `pageBy(uri: "home")` to load the Home page content from WordPress.

- **Blog (`src/pages/Blog.jsx`)**  
  Uses `posts(first: 10, where: { orderby: { field: DATE, order: DESC } })` to list recent posts with title, date, excerpt, and slug.

- **Contact (`src/pages/Contact.jsx`)**  
  - Query: `pageBy(uri: "contact")` to display editable copy from WordPress.
  - Mutation: `submitContact(input: SubmitContactInput!)` to send `name`, `email`, and `message` to WordPress, where they are saved as `contact_message` posts.

---

## 4. Vite Dev Proxy

`vite.config.js` (important parts):

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  plugins: [react()],
  base: isProd ? '/react/' : '/',
  server: {
    proxy: {
      '/graphql': {
        target: 'http://task-wp.infinityfreeapp.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});- In **dev**, the browser calls `http://localhost:5173/graphql`; Vite proxies that to `http://task-wp.infinityfreeapp.com/graphql`.
- In **prod**, the built app under `/react` hits `/graphql` on the same origin.

---

## 5. Deploy React to InfinityFree

### 5.1. Build

npm run buildThis generates a `dist/` folder.

### 5.2. Upload to `/react`

In InfinityFree File Manager:

1. Go to `htdocs/`.
2. Create **`react/`** if it doesn’t exist.
3. Upload the contents of `dist`:
   - `dist/index.html` → `htdocs/react/index.html`
   - `dist/assets/*` → `htdocs/react/assets/*`

Thanks to `base: '/react/'` in `vite.config.js` (for production), the static assets load correctly.

### 5.3. Access the site

Open:

- `http://task-wp.infinityfreeapp.com/react/`

Routes:

- `Home` tab → uses GraphQL `pageBy(uri: "home")`
- `Blog` tab → uses GraphQL `posts(...)`
- `Contact` tab → uses GraphQL `pageBy(uri: "contact")` and `submitContact` mutation.

---

## 6. High-Level Flow

1. User navigates to `/react` on InfinityFree.
2. React app loads, Apollo Client initialized with `/graphql`.
3. Pages call GraphQL queries to fetch content:
   - Home page → `pageBy(uri: "home")`
   - Blog page → `posts(...)`
   - Contact page → `pageBy(uri: "contact")`
4. User submits Contact form:
   - React calls `submitContact` mutation via `/graphql`.
   - WPGraphQL passes this to the custom plugin.
   - Plugin creates a `contact_message` post.
   - You can view it in `wp-admin → Contact Messages`.

This README describes the complete flow: **WordPress on InfinityFree → GraphQL via WPGraphQL → React (Vite) frontend with Apollo → deployment under `/react` on the same host**.