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
import {setupOrgMemoryTest, openOrgMemoryRhs, submitQueryInRhs, PLUGIN_ID} from './helpers/test-setup';

test.describe('Org Memory RHS panel @org-memory', () => {
    test('clicking the app bar icon opens the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);

        await expect(rhsContainer).toContainText(/Ask your workspace|Organizational Memory/);
    });

    test('clicking the app bar icon again closes the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        const appBarIcon = page.locator(`#app-bar-icon-${PLUGIN_ID}`);

        // Open
        await appBarIcon.click();
        await channelsPage.sidebarRight.toBeVisible();

        // Close by clicking again
        await appBarIcon.click();
        await expect(page.locator('#sidebar-right')).not.toBeVisible();
    });

    test('close button closes the RHS panel', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        await openOrgMemoryRhs(page, channelsPage);

        await channelsPage.sidebarRight.close();
        await expect(page.locator('#sidebar-right')).not.toBeVisible();
    });

    test('typing a query and pressing Enter shows loading then response', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        const deferred = await mockQueryResponseDeferred(page);

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'What decisions were made about the API?');

        // Verify loading indicator appears
        await expect(rhsContainer.locator('.org-memory-spinner')).toBeVisible({timeout: 5000});
        await expect(rhsContainer).toContainText('Searching your workspace...');

        // Resolve the deferred response
        deferred.resolve();

        // Verify loading goes away and response appears
        await expect(rhsContainer.locator('.org-memory-spinner')).not.toBeVisible({timeout: 10000});
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 5000});
    });

    test('response renders with markdown formatting', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        await mockQueryResponse(page);

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'What about the API?');

        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});
        await expect(rhsContainer).toContainText('Sources');
    });

    test('citation links are present with correct permalink URLs', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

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

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'API decisions');

        await expect(rhsContainer).toContainText('Sources', {timeout: 10000});

        const citationLink = rhsContainer.locator(`a[href="${citationPermalink}"]`);
        await expect(citationLink).toBeVisible();
        await expect(citationLink).toContainText('[1]');
    });

    test('citation link navigates to the original post permalink', async ({pw}) => {
        const {adminClient, channelsPage, page, team} = await setupOrgMemoryTest(pw);

        // Create a real post that we can navigate to
        const channel = await adminClient.getChannelByName(team.id, 'town-square');
        const realPost = await adminClient.createPost({
            channel_id: channel.id,
            message: 'This is a test post for citation navigation',
        });

        const permalink = `/${team.name}/pl/${realPost.id}`;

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

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'Show me the decision');

        await expect(rhsContainer).toContainText('Sources', {timeout: 10000});

        const citationLink = rhsContainer.locator(`a[href="${permalink}"]`);
        await expect(citationLink).toBeVisible();
        await citationLink.click();

        await expect(page).toHaveURL(new RegExp(realPost.id), {timeout: 10000});
    });

    test('follow-up query uses follow-up endpoint and both exchanges are visible', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        await mockQueryResponse(page);
        await mockFollowupResponse(page);

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'What about the API redesign?');

        // Wait for initial response
        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});

        // Submit a follow-up query
        const followUpInput = rhsContainer.locator('textarea[placeholder="Ask a follow-up question..."]');
        await expect(followUpInput).toBeVisible({timeout: 5000});
        await followUpInput.fill('When was it completed?');
        await followUpInput.press('Enter');

        // Wait for follow-up response
        await expect(rhsContainer).toContainText('completed in October', {timeout: 10000});

        // Verify both exchanges are visible in the conversation history
        await expect(rhsContainer).toContainText('What about the API redesign?');
        await expect(rhsContainer).toContainText('API was redesigned');
        await expect(rhsContainer).toContainText('When was it completed?');
        await expect(rhsContainer).toContainText('completed in October');
    });

    test('pressing Enter with empty input does not trigger API call', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        // Set up a mock that tracks whether it was called
        let apiCalled = false;
        await page.route('**/plugins/org-memory/api/v1/query', async (route) => {
            apiCalled = true;
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(defaultQueryResponse()),
            });
        });

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);

        const queryInput = rhsContainer.locator('textarea').first();
        await queryInput.press('Enter');

        // Wait a moment to ensure no API call is made
        await page.waitForTimeout(1000);

        expect(apiCalled).toBe(false);
        await expect(rhsContainer.locator('.org-memory-spinner')).not.toBeVisible();
    });

    test('New conversation resets the panel to initial state', async ({pw}) => {
        const {channelsPage, page} = await setupOrgMemoryTest(pw);

        await mockQueryResponse(page);

        const rhsContainer = await openOrgMemoryRhs(page, channelsPage);
        await submitQueryInRhs(rhsContainer, 'What about the API?');

        await expect(rhsContainer).toContainText('API was redesigned', {timeout: 10000});

        // Click "New conversation" to reset
        const newConvButton = rhsContainer.locator('button', {hasText: '+ New conversation'});
        await expect(newConvButton).toBeVisible();
        await newConvButton.click();

        // Verify the panel resets to initial state
        const initialInput = rhsContainer.locator('textarea[placeholder="Ask a question about your workspace..."]');
        await expect(initialInput).toBeVisible({timeout: 5000});
        await expect(rhsContainer).not.toContainText('API was redesigned');
        await expect(rhsContainer).toContainText('Ask your workspace');
    });
});
