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
import {setupOrgMemoryTest, PLUGIN_ID} from './helpers/test-setup';

test.describe('Org Memory slash command and WebSocket @org-memory', () => {
    test('slash command /ask produces an ephemeral post with response and citations', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        await mockSlashCommandResponse(page,
            'Based on workspace conversations, the API decisions include REST endpoints and versioned APIs. [1](/test-team/pl/mock-post-1)',
        );

        await channelsPage.postMessage('/ask what decisions were made about the API?');

        const lastPost = await channelsPage.getLastPost();
        await lastPost.toBeVisible();
        await lastPost.toContainText('API decisions');

        const postContainer = lastPost.container;
        const citationLink = postContainer.locator('a[href*="/test-team/pl/mock-post-1"]');
        await expect(citationLink).toBeVisible({timeout: 5000});
    });

    test('WebSocket thread summary event updates Redux state', async ({pw}) => {
        const {adminClient, channelsPage, page, team} = await setupOrgMemoryTest(pw);

        await mockQueryResponse(page);

        // Create a thread (root post + reply)
        const channel = await adminClient.getChannelByName(team.id, 'town-square');
        const rootPost = await adminClient.createPost({
            channel_id: channel.id,
            message: 'Thread root post for summary testing',
        });
        await adminClient.createPost({
            channel_id: channel.id,
            message: 'Reply to thread',
            root_id: rootPost.id,
        });

        // Reload to see the new posts
        await channelsPage.goto();
        await channelsPage.toBeVisible();
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);

        // Open the RHS so the plugin's WebSocket handler is active
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await expect(appBarIcon).toBeVisible({timeout: 10000});
        await appBarIcon.click();
        await page.locator('#sidebar-right').waitFor({state: 'visible'});

        // Simulate a WebSocket event by dispatching the Redux action directly.
        // This mimics what the WebSocket handler does when the server sends
        // custom_org-memory_thread_summary_ready.
        await page.evaluate((rootId: string) => {
            const store = (window as any).store || (window as any).__store;
            if (store) {
                store.dispatch({
                    type: 'org-memory/THREAD_SUMMARY_AVAILABLE',
                    rootId,
                });
            }
        }, rootPost.id);

        // Verify the thread summary state was updated in Redux
        const summaryAvailable = await page.evaluate((rootId: string) => {
            const store = (window as any).store || (window as any).__store;
            if (!store) {
                return false;
            }
            const state = store.getState();
            return state['plugins-org-memory']?.threadSummariesAvailable?.[rootId] === true;
        }, rootPost.id);

        expect(summaryAvailable).toBe(true);
    });
});
