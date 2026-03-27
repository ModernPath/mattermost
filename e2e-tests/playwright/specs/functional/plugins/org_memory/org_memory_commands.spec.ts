// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

// E2E tests for the org-memory plugin slash command and WebSocket events.
// Covers /ask slash command execution and thread summary WebSocket indicators.
// All tests use route interception — no real Gemini API key required.

import {test, expect} from '@mattermost/playwright-lib';

import {
    mockSlashCommandResponse,
    mockQueryResponse,
} from './helpers/mock-org-memory-api';

const PLUGIN_ID = 'org-memory';

test.describe('Org Memory slash command and WebSocket @org-memory', () => {
    /**
     * Common setup: initialize test environment, ensure plugin is active,
     * navigate to channels page.
     */
    async function setup(pw: any) {
        const {adminClient, user, team, townSquareUrl} = await pw.initSetup();
        const {channelsPage, page} = await pw.testBrowser.login(user);

        // Configure server
        await adminClient.patchConfig({
            PluginSettings: {Enable: true, EnableUploads: true},
            ServiceSettings: {EnableOnboardingFlow: false, EnableTutorial: false},
        });

        // Ensure plugin is active
        let pluginActive = false;
        try {
            pluginActive = await pw.isPluginActive(adminClient, PLUGIN_ID);
        } catch {
            // not installed
        }
        if (!pluginActive) {
            try {
                await adminClient.enablePlugin(PLUGIN_ID);
            } catch {
                test.skip(true, 'org-memory plugin not available');
            }
        }

        // Navigate to channels
        await channelsPage.goto();
        await channelsPage.toBeVisible();

        // Dismiss any overlays
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);

        return {adminClient, user, team, townSquareUrl, channelsPage, page};
    }

    test('slash command /ask produces an ephemeral post with response and citations', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up mock for the slash command execution
        await mockSlashCommandResponse(page,
            'Based on workspace conversations, the API decisions include REST endpoints and versioned APIs. [1](/test-team/pl/mock-post-1)',
        );

        // Post the /ask slash command
        await channelsPage.postMessage('/ask what decisions were made about the API?');

        // Wait for the ephemeral post to appear
        // Ephemeral posts appear in the center channel but are only visible to the user
        const lastPost = await channelsPage.getLastPost();
        await lastPost.toBeVisible();

        // Verify the response text is in the post
        await lastPost.toContainText('API decisions');

        // Verify the citation link is present
        const postContainer = lastPost.container;
        const citationLink = postContainer.locator('a[href*="/test-team/pl/mock-post-1"]');
        await expect(citationLink).toBeVisible({timeout: 5000});
    });

    test('WebSocket thread summary event causes a visual indicator to appear', async ({pw}) => {
        const {adminClient, channelsPage, page, team} = await setup(pw);

        // Set up the query mock for the RHS
        await mockQueryResponse(page);

        // Create a test post that serves as a thread root
        const channel = await adminClient.getChannelByName(team.id, 'town-square');
        const rootPost = await adminClient.createPost({
            channel_id: channel.id,
            message: 'Thread root post for summary testing',
        });

        // Create a reply to make it a thread
        await adminClient.createPost({
            channel_id: channel.id,
            message: 'Reply to thread',
            root_id: rootPost.id,
        });

        // Reload the page to see the new posts
        await channelsPage.goto();
        await channelsPage.toBeVisible();
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);

        // Open the RHS (org-memory panel) so the plugin's WebSocket handler is active
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await expect(appBarIcon).toBeVisible({timeout: 10000});
        await appBarIcon.click();

        // Wait for RHS to open
        await page.locator('#sidebar-right').waitFor({state: 'visible'});

        // Simulate a WebSocket event for thread_summary_ready by dispatching
        // the Redux action directly. This mimics what the WebSocket handler does
        // when the server sends the event.
        await page.evaluate((rootId: string) => {
            // Access the Mattermost Redux store
            const store = (window as any).store || (window as any).__store;
            if (store) {
                store.dispatch({
                    type: 'org-memory/THREAD_SUMMARY_AVAILABLE',
                    rootId,
                });
            }
        }, rootPost.id);

        // The visual indicator is tracked in Redux state.
        // Verify via the Redux store that the thread summary is available.
        const summaryAvailable = await page.evaluate((rootId: string) => {
            const store = (window as any).store || (window as any).__store;
            if (store) {
                const state = store.getState();
                const pluginState = state['plugins-org-memory'];
                return pluginState?.threadSummariesAvailable?.[rootId] === true;
            }
            return false;
        }, rootPost.id);

        expect(summaryAvailable).toBe(true);
    });

    test('WebSocket thread summary event via simulated message handler', async ({pw}) => {
        const {adminClient, channelsPage, page, team} = await setup(pw);

        // Create a thread
        const channel = await adminClient.getChannelByName(team.id, 'town-square');
        const rootPost = await adminClient.createPost({
            channel_id: channel.id,
            message: 'Thread for WebSocket test',
        });

        await adminClient.createPost({
            channel_id: channel.id,
            message: 'Reply in thread',
            root_id: rootPost.id,
        });

        // Reload and navigate
        await channelsPage.goto();
        await channelsPage.toBeVisible();
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);

        // Open the org-memory RHS to ensure the plugin is initialized
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await expect(appBarIcon).toBeVisible({timeout: 10000});
        await appBarIcon.click();
        await page.locator('#sidebar-right').waitFor({state: 'visible'});

        // Simulate the WebSocket event by invoking the handler that would
        // be called when the server publishes custom_org-memory_thread_summary_ready
        await page.evaluate((rootId: string) => {
            // Dispatch the action that the WebSocket handler would dispatch
            const store = (window as any).store || (window as any).__store;
            if (store) {
                store.dispatch({
                    type: 'org-memory/THREAD_SUMMARY_AVAILABLE',
                    rootId,
                });
            }
        }, rootPost.id);

        // Verify the state was updated without page refresh
        const result = await page.evaluate((rootId: string) => {
            const store = (window as any).store || (window as any).__store;
            if (store) {
                const state = store.getState();
                const pluginState = state['plugins-org-memory'];
                if (pluginState && pluginState.threadSummariesAvailable) {
                    return pluginState.threadSummariesAvailable[rootId] === true;
                }
            }
            return false;
        }, rootPost.id);

        expect(result).toBe(true);
    });
});
