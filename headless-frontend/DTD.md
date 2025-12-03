## Decision & Technical Document (DTD)

### 1. Project Summary
- **Goal**: Build a headless stack where WordPress supplies all content through GraphQL and a modern React frontend renders it.
- **Stack**:
  - **Backend**: WordPress + WPGraphQL on InfinityFree (free hosting).
  - **Frontend**: React (Vite) with Apollo Client, deployed under `/react` on the same InfinityFree origin.
  - **Data Contracts**: Custom GraphQL mutation `submitContact` plus stock WPGraphQL queries (`pageBy`, `posts`).

### 2. Platform Choices
| Layer | Choice | Reasoning |
| --- | --- | --- |
| Hosting | **InfinityFree** | Free PHP hosting, supports custom plugins and subdirectories (e.g. `/react`). |
| CMS | **WordPress** | Familiar authoring UI, plugin ecosystem, easy WPGraphQL integration. |
| API | **WPGraphQL** | Gives GraphQL endpoint at `/graphql`, aligns with modern frontend patterns. |
| Frontend | **React (Vite)** | Fast DX with HMR, easy deployment as static assets, supports Apollo. |
| Data Layer | **Apollo Client** | Declarative queries/mutations, cache, error/loading states. |

### 3. Setup Flow (Backend)
1. **InfinityFree account** → create hosting subdomain.
2. **Install WordPress** via Softaculous into `htdocs/`.
3. **Configure WP**:
   - Settings → Permalinks → _Post name_.
   - Create pages `Home` (slug `home`) and `Contact` (slug `contact`).
   - Add blog posts.
4. **Install WPGraphQL** plugin (`Plugins → Add New → "WPGraphQL"`).
5. **Add custom plugin** `headless-contact-graphql` for mutation & storage of contact messages.
6. (Optional) Install WPGraphiQL for testing queries.

### 4. Custom GraphQL Mutation
- **File**: `wp-content/plugins/headless-contact-graphql/headless-contact-graphql.php`
- **Features**:
  - Registers `contact_message` custom post type (private, UI visible in admin).
  - Registers `SubmitContactInput`, `SubmitContactPayload`.
  - Adds `submitContact(input: { name, email, message })` mutation that sanitizes data, stores post, returns `{ success, message }`.

### 5. Frontend Architecture
| Component | Purpose |
| --- | --- |
| `src/apolloClient.js` | Configures Apollo with `HttpLink` pointing to `/graphql`. |
| `src/main.jsx` | Wraps `App` with `ApolloProvider` + `BrowserRouter` (dynamic basename). |
| `src/App.jsx` | Layout shell, navigation, cursor glow effect, routes. |
| `src/pages/Home.jsx` | GraphQL query `pageBy(uri: "home")`, hero layout. |
| `src/pages/Blog.jsx` | GraphQL query `posts(...)`, responsive cards. |
| `src/pages/Contact.jsx` | Query `pageBy(uri: "contact")`, mutation `submitContact`. |
| `src/index.css` | Design system: gradients, cards, responsive behavior, animations. |

### 6. Development Workflow
1. `npm install`
2. `npm run dev`
3. Vite proxy (defined in `vite.config.js`) maps `/graphql` → `http://task-wp.infinityfreeapp.com/graphql`.
4. Content updates happen in WordPress; frontend reflects them instantly via GraphQL.

### 7. Deployment Workflow
1. Build: `npm run build` → outputs `dist/`.
2. On InfinityFree:
   - `htdocs/react/index.html`
   - `htdocs/react/assets/*`
3. Because `base` is set to `/react/`, assets load correctly; Apollo uses `/graphql` on same origin.

### 8. Resources & References
- **InfinityFree**: https://infinityfree.net
- **WordPress Admin**: `http://<your-subdomain>.infinityfreeapp.com/wp-admin`
- **WPGraphQL**: https://www.wpgraphql.com/
- **Vite**: https://vitejs.dev/
- **Apollo Client**: https://www.apollographql.com/docs/react/

### 9. Operational Notes
- Keep WPGraphQL and the custom plugin active; otherwise React queries/mutations fail.
- Contact submissions appear in `wp-admin → Contact Messages`.
- For new environments, update `vite.config.js` proxy target and rebuild.

### 10. Future Enhancements
- Add authentication or preview modes via WPGraphQL JWT.
- Introduce Netlify build pipeline if you decouple frontend hosting from InfinityFree.
- Add more custom GraphQL types (e.g., hero sections, callouts) for richer layouts.


