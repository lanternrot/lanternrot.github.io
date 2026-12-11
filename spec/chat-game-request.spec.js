import { example } from "./vocabulary/index.js";

// Story C: Asking for a chat game
//
// Rule C1: the chat game request is on the Chat games page. It asks for an email and a Twitch channel, plus what they have in mind if they like, and nothing else.

// C1.1 What it asks
//   Given a visitor is on the Chat games page
//   Then the chat game request asks only for an email, a Twitch channel and what they have in mind
// approved 2026-12-11
example("C1.1 What it asks", async s => {
  await s.aVisitorIsOn("the Chat games page");
  await s.expectTheChatGameRequestAsksOnlyFor(["email", "Twitch channel", "what they have in mind"]);
});

// C1.2 A request carries the email, the channel and the idea
//   Given a visitor is on the Chat games page
//   And the form service takes requests
//   When they ask for a chat game with the email mira@example.com, the channel "mirastreams" and the idea "a frog pond"
//   Then Patrick gets a chat game request from mira@example.com for mirastreams, saying "a frog pond"
//   And the page says Patrick will write back to mira@example.com
// approved 2026-12-11
example("C1.2 A request carries the email, the channel and the idea", async s => {
  await s.aVisitorIsOn("the Chat games page");
  s.theFormServiceTakesRequests();
  await s.theyAskForAChatGame({ email: "mira@example.com", channel: "mirastreams", idea: "a frog pond" });
  s.expectPatrickGetsAChatGameRequest({ from: "mira@example.com", forChannel: "mirastreams", saying: "a frog pond" });
  await s.expectThePageSaysPatrickWillWriteBackTo("mira@example.com");
});

// C1.3 The idea is optional
//   Given a visitor is on the Chat games page
//   And the form service takes requests
//   When they ask for a chat game with the email mira@example.com, the channel "mirastreams" and no idea
//   Then Patrick gets a chat game request from mira@example.com for mirastreams
// approved 2026-12-11
example("C1.3 The idea is optional", async s => {
  await s.aVisitorIsOn("the Chat games page");
  s.theFormServiceTakesRequests();
  await s.theyAskForAChatGame({ email: "mira@example.com", channel: "mirastreams" });
  s.expectPatrickGetsAChatGameRequest({ from: "mira@example.com", forChannel: "mirastreams" });
});

// C1.4 No channel, nothing sent
//   Given a visitor is on the Chat games page
//   When they ask for a chat game with the email mira@example.com and no channel
//   Then Patrick gets no chat game request
//   And the form asks for the channel
// approved 2026-12-11
example("C1.4 No channel, nothing sent", async s => {
  await s.aVisitorIsOn("the Chat games page");
  await s.theyAskForAChatGame({ email: "mira@example.com" });
  s.expectPatrickGetsNoChatGameRequest();
  await s.expectTheFormAsksForThe("Twitch channel");
});

// C1.5 No email, nothing sent
//   Given a visitor is on the Chat games page
//   When they ask for a chat game with no email and the channel "mirastreams"
//   Then Patrick gets no chat game request
//   And the form asks for the email
// approved 2026-12-11
example("C1.5 No email, nothing sent", async s => {
  await s.aVisitorIsOn("the Chat games page");
  await s.theyAskForAChatGame({ channel: "mirastreams" });
  s.expectPatrickGetsNoChatGameRequest();
  await s.expectTheFormAsksForThe("Email");
});

// C1.6 The form service doesn't answer
//   Given a visitor is on the Chat games page
//   And the form service doesn't answer
//   When they ask for a chat game with the email mira@example.com, the channel "mirastreams" and the idea "a frog pond"
//   Then Patrick gets no chat game request
//   And the page says the request didn't send
//   And the form still holds mira@example.com, "mirastreams" and "a frog pond"
// approved 2026-12-11
example("C1.6 The form service doesn't answer", async s => {
  await s.aVisitorIsOn("the Chat games page");
  s.theFormServiceDoesntAnswer();
  await s.theyAskForAChatGame({ email: "mira@example.com", channel: "mirastreams", idea: "a frog pond" });
  s.expectPatrickGetsNoChatGameRequest();
  await s.expectThePageSaysTheRequestDidntSend();
  await s.expectTheFormStillHolds("mira@example.com", "mirastreams", "a frog pond");
});
