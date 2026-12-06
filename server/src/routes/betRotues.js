import express from "express";
import {
    createBet,
    createWager,
    displayAllBets,
    displayAllGroups,
    displayBetWagers,
    displayGroupBets,
    displayGroupWagers,
    displaySpecificBets,
    cashOutBets,
    createGroup
} from "../controllers/betControllers.js";
import validateToken from "../middleware/validateToken.js";

const router = express.Router();

router.use(validateToken);

router.post("/create_bet", createBet);
router.post("/create_wager", createWager);
router.get("/display_all_bets", displayAllBets);
router.get("/display_all_groups", displayAllGroups);
router.get("/display_specific_bet/:id", displaySpecificBets);
router.get("/display_bet_wagers/:id", displayBetWagers);
router.get("/display_group_bets/:group_id", displayGroupBets);
router.get("/display_group_wagers/:group_id", displayGroupWagers);
router.get("/display_group_wagers/:group_id/:bet_id", displayGroupWagers);
router.post("/cashout_bets/:id", cashOutBets);
router.post("/create_group", createGroup)

export default router;
