// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

// E2E tests for the org-memory plugin RHS panel.
// Covers opening/closing, query submission, loading states,
// response rendering, citation navigation, follow-up queries,
// empty query handling, and new conversation reset.
// All tests use route interception — no real Gemini API key required.

import {test, expect} from '@mattermost/playwright-lib';

import {
    mockQueryResponse,
    mockQueryResponseDeferred,
    mockFollowupResponse,
    defaultQueryResponse,
} from './helpers/mock-org-memory-api';

const PLUGIN_ID = 'org-memory';

test.describe('Org Memory RHS panel @org-memory', () => {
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

    test('clicking the app bar icon opens the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Click the org-memory app bar icon
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await expect(appBarIcon).toBeVisible();
        await appBarIcon.click();

        // Verify the RHS panel opens — it should show the sidebar-right container
        await channelsPage.sidebarRight.toBeVisible();

        // Verify the RHS contains the "Ask your workspace" heading or
        // the "Organizational Memory" title
        const rhsContainer = page.locator('#sidebar-right');
        await expect(rhsContainer).toContainText(/Ask your workspace|Organizational Memory/);
    });

    test('clicking the app bar icon again closes the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);

        // Open
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        // Close by clicking again
        await appBarIcon.click();
        await expect(page.locator('#sidebar-right')).not.toBeVisible();
    });

    test('close button closes the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Open the RHS
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        // Close via the close button
        await channelsPage.sidebarRight.close();
        await expect(page.locator('#sidebar-right')).not.toBeVisible();
    });

    test('typing a query and pressing Enter shows loading then response', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up deferred mock to observe loading state
        const deferred = await mockQueryResponseDeferred(page);

        // Open the RHS
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        // Type a query and submit
        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('What decisions were made about the API?');
        await queryInput.press('Enter');

        // Verify loading indicator appears
        await expect(rhsContainer.locator('.org-memory-spinner')).toBeVisible({timeout: 5000});
        await expect(rhsContainer).toContainText('Searching your workspace...');

        // Resolve the deferred response
        deferred.resolve();

        // Verify the response appears (loading goes away)
        await expect(rhsContainer.locator('.org-memory-spinner')).not.toBeVisible({timeout: 10000});

        // Verify the response text is rendered
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 5000});
    });

    test('response renders with markdown formatting', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up immediate mock response
        await mockQueryResponse(page);

        // Open the RHS and submit a query
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('What about the API?');
        await queryInput.press('Enter');

        // Wait for response to render
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});

        // Verify the "Sources" section is present
        await expect(rhsContainer).toContainText('Sources');
    });

    test('citation links are present with correct permalink URLs', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up mock response with known citation permalinks
        const citationPermalink = '/test-team/pl/mock-post-1';
        await mockQueryResponse(page, defaultQueryResponse({
            citations: [
                {
                    ref_number: 1,
                    post_id: 'mock-post-1',
                    permalink: citationPermalink,
                    channel_name: 'engineering',
                    author: 'alice',
                    snippet: 'We decided to redesign the API.',
                },
            ],
        }));

        // Open the RHS and submit a query
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('API decisions');
        await queryInput.press('Enter');

        // Wait for response
        await expect(rhsContainer).toContainText('Sources', {timeout: 10000});

        // Verify citation link exists with correct href
        const citationLink = rhsContainer.locator(`a[href="${citationPermalink}"]`);
        await expect(citationLink).toBeVisible();
        await expect(citationLink).toContainText('[1]');
    });

    test('citation link navigates to the original post permalink', async ({pw}) => {
        const {adminClient, channelsPage, page, team} = await setup(pw);

        // Create a real post that we can navigate to
        const channel = await adminClient.getChannelByName(team.id, 'town-square');
        const realPost = await adminClient.createPost({
            channel_id: channel.id,
            message: 'This is a test post for citation navigation',
        });

        const permalink = `/${team.name}/pl/${realPost.id}`;

        // Set up mock response with permalink to the real post
        await mockQueryResponse(page, defaultQueryResponse({
            citations: [
                {
                    ref_number: 1,
                    post_id: realPost.id,
                    permalink,
                    channel_name: 'town-square',
                    author: 'sysadmin',
                    snippet: 'Test post for citation',
                },
            ],
        }));

        // Open the RHS and submit a query
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('Show me the decision');
        await queryInput.press('Enter');

        // Wait for citation link to appear
        await expect(rhsContainer).toContainText('Sources', {timeout: 10000});

        // Click the citation link
        const citationLink = rhsContainer.locator(`a[href="${permalink}"]`);
        await expect(citationLink).toBeVisible();
        await citationLink.click();

        // Verify navigation — the URL should contain the permalink path
        // or the post should be visible/highlighted in the channel
        await expect(page).toHaveURL(new RegExp(realPost.id), {timeout: 10000});
    });

    test('follow-up query uses follow-up endpoint and both exchanges are visible', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up mocks for both initial and follow-up queries
        await mockQueryResponse(page);
        await mockFollowupResponse(page);

        // Open the RHS and submit initial query
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('What about the API redesign?');
        await queryInput.press('Enter');

        // Wait for initial response
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});

        // Now the follow-up input should appear
        const followUpInput = rhsContainer.locator('textarea[placeholder="Ask a follow-up question..."]');
        await expect(followUpInput).toBeVisible({timeout: 5000});

        // Submit a follow-up query
        await followUpInput.fill('When was it completed?');
        await followUpInput.press('Enter');

        // Wait for follow-up response
        await expect(rhsContainer).toContainText('completed in October', {timeout: 10000});

        // Verify both exchanges are visible in the conversation history
        // The initial query and its response
        await expect(rhsContainer).toContainText('What about the API redesign?');
        await expect(rhsContainer).toContainText('API was redesigned');

        // The follow-up query and its response
        await expect(rhsContainer).toContainText('When was it completed?');
        await expect(rhsContainer).toContainText('completed in October');
    });

    test('pressing Enter with empty input does not trigger API call', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up a mock that would fail the test if called
        let apiCalled = false;
        await page.route('**/plugins/org-memory/api/v1/query', async (route) => {
            apiCalled = true;
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(defaultQueryResponse()),
            });
        });

        // Open the RHS
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        // Press Enter with empty input
        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.press('Enter');

        // Wait a moment to ensure no API call is made
        await page.waitForTimeout(1000);

        // Verify no API call was made
        expect(apiCalled).toBe(false);

        // Verify no loading indicator appears
        await expect(rhsContainer.locator('.org-memory-spinner')).not.toBeVisible();
    });

    test('New conversation resets the panel to initial state', async ({pw}) => {
        const {channelsPage, page} = await setup(pw);

        // Set up mock response
        await mockQueryResponse(page);

        // Open the RHS and submit a query
        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        const rhsContainer = page.locator('#sidebar-right');
        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.fill('What about the API?');
        await queryInput.press('Enter');

        // Wait for response
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});

        // Verify "New conversation" button is visible
        const newConvButton = rhsContainer.locator('button', {hasText: '+ New conversation'});
        await expect(newConvButton).toBeVisible();

        // Click "New conversation"
        await newConvButton.click();

        // Verify the panel resets — initial query input should reappear
        const initialInput = rhsContainer.locator('textarea[placeholder="Ask a question about your workspace..."]');
        await expect(initialInput).toBeVisible({timeout: 5000});

        // Verify conversation history is cleared
        await expect(rhsContainer).not.toContainText('API was redesigned');

        // Verify "Ask your workspace" empty state returns
        await expect(rhsContainer).toContainText('Ask your workspace');
    });
});
