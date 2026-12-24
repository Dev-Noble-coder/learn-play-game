// Where accounts are kept. Both values are meant to be public: the rules in tools/accounts.sql protect the saved games. Never put a secret key here.
// While "open" is false nobody is asked to join. To try accounts anyway, add ?accounts to the end of the game's link.
// "must" means that nobody can go on playing without an account, after "free" seconds of trying the game.
export const ACCOUNT = { url: 'https://odewjbvttvtizxjgxecz.supabase.co', key: 'sb_publishable_SemOFN_ogxEUH9SssXHOVA_O5pCkVBb', open: false, must: true, free: 180 };
