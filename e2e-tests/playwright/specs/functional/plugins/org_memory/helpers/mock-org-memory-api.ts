// Shared route interception helpers for the org-memory plugin E2E tests.
// Provides reusable functions for mocking the plugin's API endpoints
// using Playwright's page.route() API, eliminating dependency on
// a real Gemini API key or server-side processing.

import type {Page} from '@playwright/test';

/**
 * Default mock response for a query — includes answer, citations, and session.
 */
export function defaultQueryResponse(overrides: Record<string, any> = {}) {
    return {
        answer: 'Based on the workspace conversations, the API was redesigned in Q3 to use REST endpoints with OpenAPI documentation [1]. The team agreed on versioned endpoints [2].',
        citations: [
            {
                ref_number: 1,
                post_id: 'mock-post-1',
                permalink: '/test-team/pl/mock-post-1',
                channel_name: 'engineering',
                author: 'alice',
                snippet: 'We decided to redesign the API using REST.',
            },
            {
                ref_number: 2,
                post_id: 'mock-post-2',
                permalink: '/test-team/pl/mock-post-2',
                channel_name: 'architecture',
                author: 'bob',
                snippet: 'Versioned endpoints are the way to go.',
            },
        ],
        session_id: 'mock-session-001',
        ...overrides,
    };
}

/**
 * Default mock response for a follow-up query.
 */
export function defaultFollowUpResponse(overrides: Record<string, any> = {}) {
    return {
        answer: 'The REST API redesign was completed in October. The main changes included switching from GraphQL to REST, adding OpenAPI specs, and implementing versioned endpoints [1].',
        citations: [
            {
                ref_number: 1,
                post_id: 'mock-post-3',
                permalink: '/test-team/pl/mock-post-3',
                channel_name: 'engineering',
                author: 'charlie',
                snippet: 'Migration from GraphQL completed.',
            },
        ],
        session_id: 'mock-session-001',
        ...overrides,
    };
}

/**
 * Default mock thread summary response.
 */
export function defaultThreadSummaryResponse(rootId: string, overrides: Record<string, any> = {}) {
    return {
        root_id: rootId,
        channel_id: 'mock-channel-1',
        summary: 'The team discussed deployment strategy and agreed on blue-green deployments.',
        key_takeaways: [
            'Blue-green deployment was chosen',
            'Rollback plan documented',
        ],
        extractions: [
            {type: 'decision', content: 'Use blue-green deployment', confidence: 0.95},
            {type: 'action_item', content: 'Document rollback procedures', confidence: 0.88},
        ],
        post_count: 12,
        generated_at: new Date().toISOString(),
        ...overrides,
    };
}

/**
 * Intercept the query endpoint and return a mock response.
 *
 * @param page - Playwright page instance
 * @param response - The mock response to return (defaults to defaultQueryResponse)
 * @param delay - Optional delay in ms before fulfilling (useful for testing loading states)
 * @returns A promise that resolves when the route is registered
 */
export async function mockQueryResponse(
    page: Page,
    response?: Record<string, any>,
    delay?: number,
): Promise<void> {
    const body = response || defaultQueryResponse();

    await page.route('**/plugins/org-memory/api/v1/query', async (route) => {
        // Only intercept POST requests to the query endpoint
        if (route.request().method() !== 'POST') {
            await route.fallback();
            return;
        }

        if (delay) {
            await new Promise((resolve) => setTimeout(resolve, delay));
        }

        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(body),
        });
    });
}

/**
 * Intercept the follow-up query endpoint and return a mock response.
 *
 * @param page - Playwright page instance
 * @param response - The mock response to return (defaults to defaultFollowUpResponse)
 * @param delay - Optional delay in ms before fulfilling
 * @returns A promise that resolves when the route is registered
 */
export async function mockFollowupResponse(
    page: Page,
    response?: Record<string, any>,
    delay?: number,
): Promise<void> {
    const body = response || defaultFollowUpResponse();

    await page.route('**/plugins/org-memory/api/v1/query/followup', async (route) => {
        if (route.request().method() !== 'POST') {
            await route.fallback();
            return;
        }

        if (delay) {
            await new Promise((resolve) => setTimeout(resolve, delay));
        }

        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(body),
        });
    });
}

/**
 * Intercept the thread summary endpoint for a specific root ID and return a mock response.
 *
 * @param page - Playwright page instance
 * @param rootId - The root post ID to match in the URL
 * @param summary - Optional custom summary response
 * @returns A promise that resolves when the route is registered
 */
export async function mockThreadSummary(
    page: Page,
    rootId: string,
    summary?: Record<string, any>,
): Promise<void> {
    const body = summary || defaultThreadSummaryResponse(rootId);

    await page.route(`**/plugins/org-memory/api/v1/threads/${rootId}/summary`, async (route) => {
        if (route.request().method() !== 'GET') {
            await route.fallback();
            return;
        }

        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(body),
        });
    });
}

/**
 * Intercept the query endpoint with a controlled promise that allows
 * the test to observe loading state before resolving.
 *
 * @param page - Playwright page instance
 * @param response - The mock response to return when resolved
 * @returns An object with a `resolve` function to fulfill the response
 */
export async function mockQueryResponseDeferred(
    page: Page,
    response?: Record<string, any>,
): Promise<{resolve: () => void; reject: (error: string) => void}> {
    const body = response || defaultQueryResponse();
    let resolvePromise: () => void;
    let rejectPromise: (error: string) => void;

    const deferredPromise = new Promise<void>((resolve, reject) => {
        resolvePromise = resolve;
        rejectPromise = (error: string) => reject(new Error(error));
    });

    await page.route('**/plugins/org-memory/api/v1/query', async (route) => {
        if (route.request().method() !== 'POST') {
            await route.fallback();
            return;
        }

        try {
            await deferredPromise;
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(body),
            });
        } catch {
            await route.fulfill({
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({error: 'Internal Server Error'}),
            });
        }
    });

    return {
        resolve: resolvePromise!,
        reject: rejectPromise!,
    };
}

/**
 * Intercept the slash command execution and return a mock ephemeral response.
 * Mattermost handles slash commands through the /api/v4/commands/execute endpoint.
 *
 * @param page - Playwright page instance
 * @param responseText - The text to include in the ephemeral response
 */
export async function mockSlashCommandResponse(
    page: Page,
    responseText?: string,
): Promise<void> {
    const text = responseText || 'Based on workspace conversations, the API decisions include REST endpoints and versioned APIs. [1](/test-team/pl/mock-post-1)';

    await page.route('**/api/v4/commands/execute', async (route) => {
        const request = route.request();
        if (request.method() !== 'POST') {
            await route.fallback();
            return;
        }

        try {
            const postData = request.postDataJSON();
            if (postData?.command?.startsWith('/ask')) {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        response_type: 'ephemeral',
                        text,
                    }),
                });
                return;
            }
        } catch {
            // Not our command, fall through
        }

        await route.fallback();
    });
}

/**
 * Remove all org-memory API route interceptors.
 *
 * @param page - Playwright page instance
 */
export async function unmockAllRoutes(page: Page): Promise<void> {
    await page.unroute('**/plugins/org-memory/api/v1/query');
    await page.unroute('**/plugins/org-memory/api/v1/query/followup');
    await page.unroute('**/plugins/org-memory/api/v1/threads/*/summary');
    await page.unroute('**/api/v4/commands/execute');
}
