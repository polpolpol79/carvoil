
/**
 * CARVO SHOPIFY ENGINE 2026 - STABLE VERSION
 * -------------------------
 */

const SHOPIFY_STORE_DOMAIN = 'p55ixb-xx.myshopify.com'; 
const STOREFRONT_ACCESS_TOKEN = '2db8822e9e37450609fba3b4ccd73a74'; 
const API_VERSION = '2025-01';

export async function shopifyFetch({ query, variables = {} }: { query: string, variables?: any }) {
  if (!SHOPIFY_STORE_DOMAIN || !STOREFRONT_ACCESS_TOKEN) {
    return { error: 'CONFIG_MISSING' };
  }

  try {
    const url = `https://${SHOPIFY_STORE_DOMAIN}/api/${API_VERSION}/graphql.json`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': STOREFRONT_ACCESS_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      return { error: `HTTP_ERROR_${response.status}` };
    }

    const json = await response.json();
    return { data: json.data };
  } catch (error) {
    console.error('Shopify Connection Failed:', error);
    return { error: 'NETWORK_ERROR' };
  }
}

export const GET_COLLECTIONS_QUERY = `
  query getCollections($first: Int!) {
    collections(first: $first) {
      edges {
        node {
          id
          title
          handle
        }
      }
    }
  }
`;

export const GET_COLLECTION_PRODUCTS_QUERY = `
  query getCollectionProducts($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      title
      products(first: $first) {
        edges {
          node {
            id
            title
            handle
            description
            availableForSale
            priceRange {
              minVariantPrice {
                amount
              }
            }
            images(first: 10) {
              edges {
                node {
                  url
                }
              }
            }
            variants(first: 1) {
              edges {
                node {
                  id
                }
              }
            }
          }
        }
      }
    }
  }
`;

export function getCheckoutUrl(variantId: string) {
  const cleanId = variantId.split('/').pop();
  return `https://${SHOPIFY_STORE_DOMAIN}/cart/${cleanId}:1`;
}
