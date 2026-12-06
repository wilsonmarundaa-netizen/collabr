import { apiRequest } from "./http.js";

function request(path, options) {
    return apiRequest("/api/bets", path, options);
}

export async function fetchBets() {
    const data = await request("display_all_bets");
    return data.bets;
}

export async function fetchGroups() {
    const data = await request("display_all_groups");
    return data.groups;
}

export async function fetchGroupBets(groupId) {
    const data = await request(`display_group_bets/${encodeURIComponent(groupId)}`);
    return data.bets;
}

export async function fetchBetWagers(betId) {
    const data = await request(`display_bet_wagers/${encodeURIComponent(betId)}`);
    return data.wagers;
}

export async function fetchGroupBetWagers(groupId, betId) {
    const data = await request(
        `display_group_wagers/${encodeURIComponent(groupId)}/${encodeURIComponent(betId)}`
    );
    return data.wagers;
}

export async function createBet(topic) {
    return request("create_bet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(topic)
    });
}

export async function createWager(wager) {
    return request("create_wager", {
        method: "POST",
        body: JSON.stringify(wager)
    });
}

export async function createGroup(group_name) {
    return request("create_group", {
        method: "POST",
        body: JSON.stringify({ group_name })
    });
}
