import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

const client = new ApolloClient({
  link: new HttpLink({ uri: import.meta.env.VITE_GRAPHQL_URL || 'http://api.pishop.lab:8000/graphql' }),
  cache: new InMemoryCache({
    typePolicies: {
      Product: {
        fields: {
          images: {
            merge(_existing, incoming) {
              return incoming;
            },
          },
        },
      },
      Cart: {
        fields: {
          totals: {
            merge(existing, incoming) {
              return { ...existing, ...incoming };
            },
          },
        },
      },
      CartItem: {
        fields: {
          product: {
            merge(existing, incoming) {
              return { ...existing, ...incoming };
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});

export { client as apolloClient };
