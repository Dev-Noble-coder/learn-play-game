# Learn and Play

A gentle 3D street game: walk around, learn Yoruba words at the market, play Ayò, answer pretend phone calls, clear 300 go-slows, hear
Bible stories in the church, play with friends at school, and visit Father Christmas in the snow village.
In the art room she paints, colours, designs a cloth she can wear, and plays looking, ordering and path-planning games.
From 1 December to 6 January the whole street is dressed for Christmas (add `?christmas=1` to the address to see it at any time).

- **Play it on this computer:** run `node tools/serve.mjs`, then open http://localhost:5178
- **Play it online:** https://learn-play-game.vercel.app (Vercel) or https://dev-noble-coder.github.io/learn-play-game/
  (GitHub Pages). Each push to `main` updates both. Neither needs a key or an environment variable. Family recordings are left out, so the online game uses the
  computer voices.
- **Yoruba words and tone marks:** all in `game/js/words.js`, so a fluent speaker can check one file.
- **Family voices:** double-click `Record voices.cmd` and keep the black window open. A page opens where each person
  reads their lines, or where you add a WhatsApp voice note and it is cut into words. Clips are saved in `game/voices/`.
  Replaced clips are kept in `old-voices/`. Lines without a recording use the
  computer voice, so a family recording always wins.
- **Computer voices:** Spitch speaks the Yoruba and the Nigerian English. Kenyan, South African, British and American
  English come from Microsoft. Every clip is made beforehand and stored with the game, so **playing never uses any credit**.
  - **Default voices:** if a Spitch clip is missing or will not load, the game uses the Meta voice (Yoruba) or the Microsoft
    Nigerian voice (English) for that line by itself.
  - **After changing any words:** double-click `Make voices.cmd`. It makes only what is new, with the key in
    `voice-keys.txt` (one line: `SPITCH_API_KEY=your key`). If the credit runs out, the default voices fill in.
  - **Compare the two Yoruba voices:** with the game running, open http://localhost:5178/compare/ for a blind test. You can
    switch the game to the winner there.
  - The finished voices are in `game/voices/computer/`. Single clips are kept in `tools/voice-maker/clips/`.
  - Remaking the default voices needs Python with `pip install edge-tts` for English, and `npm install` in
    `tools/voice-maker` for Yoruba (about 490 MB; `node_modules` and `models` there are safe to delete afterwards).
- **Keep `voice-keys.txt` private.** Do not send it to anyone or put it online.
- **Who calls and what they say:** `game/js/phone.js`. Nothing in the game reaches a real phone.
- **Church:** nine Bible stories told on a big storybook, each with things to tap, one question, a verse to put in order and a
  short prayer. Words and verses are in `game/js/stories.js`. The verses are from the World English Bible, which is free to use.
- **School:** four friends to talk to and play with (clapping, hide and seek, sharing, puzzle cards) and Mrs Bello's pattern
  lesson. What they say is in `game/js/friends.js`. The friends are game characters: nobody online can reach the player.
- **Snow village:** Father Christmas, presents to wear, a snowman, snowballs, bells and carols (tunes only). Words are in
  `game/js/christmas.js`.
- **Art room:** what Uncle Dayo says is in `game/js/studio-words.js`, the games are in `game/js/studio.js`, and the painting
  table is `game/js/paint.js`. Pictures stay on the device they were painted on.
- **Accounts:** kept in a Supabase project. Everybody plays first, then a grown-up makes an account (see "Accounts are a must"; with
  `must: false` the game only suggests it, at most three times, after some beads). They confirm their email address by tapping a link, and can ask for a new password.
  `game/js/account-config.js` holds the project's address and its **publishable** key (never the secret key). While `open` is
  `false` there, nobody is asked to join; add `?accounts` to the game's link to try it. `tools/accounts.sql` sets the project up
  (already done), and `tools/accounts-check.sql` checks that families cannot reach each other's games. `open` is `true`
  since 24 December 2026: the project knows the game's web addresses (Authentication, URL Configuration) and sends its emails through
  Gmail with an app password (Authentication, Emails, SMTP), at most 30 an hour (Authentication, Rate Limits). To try everything without the project: `node tools/mock-accounts.mjs`.
- **Tutorial:** Kẹ́mi shows new players around by letting them do things. It starts by itself for somebody who has never played, and
  again with "How to play". Her lines are in `game/js/tour-words.js`, the steps in `game/js/tour.js`.
- **Tell us how to improve the game:** in Settings and at the end of the tutorial. Messages go to the table `feedback` in the
  Supabase project (Table Editor), set up with `tools/feedback.sql`. Nobody can read them through the game.
- **Accounts are a must:** with `must: true` in `game/js/account-config.js`, a visitor can try the game for three minutes (`free`), then a
  grown-up has to make an account or log in. It only works while `open` is true. If the accounts cannot be reached, she can carry on.
- **Who plays:** the list `players` in the schema `owner_only` of the Supabase project, set up with `tools/players.sql`. Only the owner can see it.
- **Preview of the link:** the picture is `game/preview.jpg` (1200 × 630), and the words are the `og:` lines at the top of `game/index.html`.
- **Pop-ups:** `game/js/popups.js` puts an X on each one. A new pop-up needs the class `over` and `data-out` on its closing button.
- **New puzzles:** `node tools/make-levels.mjs` finds layouts and solves each one before keeping it.
- **Checks:** `node tools/test-rules.mjs` (Ayò), `node tools/test-levels.mjs` (puzzles), `node tools/test-voices.mjs`
  (voices), `node tools/test-school.mjs` (stories, lesson and school games),
  `node tools/test-studio.mjs` (art room games), `node tools/test-account.mjs` (accounts and joining saved games) and `node tools/test-path.mjs` (walking indoors)

Uses three.js (MIT) and the Andika font (OFL). Their licences are in `game/lib` and `game/fonts`.

Voices: Spitch, Microsoft (made with `edge-tts`) and Meta's MMS Yoruba model (`facebook/mms-tts-yor`), CC BY-NC 4.0, with
pitch and speed changed. Meta's licence is for non-commercial use, and Spitch's terms limit commercial use too, so check
each company's terms before ever selling the game.
