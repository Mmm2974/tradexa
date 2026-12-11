
/* =====================================
   TRADEXA — Shared Application
   ===================================== */

(() => {
  "use strict";

  const config = window.TRADEXA_CONFIG;

  if (!config?.SUPABASE_URL || !config?.SUPABASE_PUBLISHABLE_KEY) {
    console.error("TRADEXA: Supabase configuration is missing.");
    return;
  }

  if (!window.supabase?.createClient) {
    console.error("TRADEXA: Supabase library was not loaded.");
    return;
  }

  const client = window.supabase.createClient(
    config.SUPABASE_URL,
    config.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    }
  );

  window.tradexaSupabase = client;

  window.TRADEXA = {
    // Get the currently signed-in user
    async getCurrentUser() {
      const { data, error } = await client.auth.getUser();

      if (error) throw error;
      return data.user;
    },

    // Get the current session
    async getSession() {
      const { data, error } = await client.auth.getSession();

      if (error) throw error;
      return data.session;
    },

    // Register an account
    async signUp(email, password, displayName) {
      return await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName
          },
          emailRedirectTo: window.location.origin +
            window.location.pathname
        }
      });
    },

    // Log in
    async signIn(email, password) {
      return await client.auth.signInWithPassword({
        email,
        password
      });
    },

    // Log out
    async signOut() {
      return await client.auth.signOut();
    },

    // Send password reset email
    async resetPassword(email) {
      return await client.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin +
          window.location.pathname
      });
    },

    // Update the signed-in user's profile
    async updateProfile(profile) {
      const user = await this.getCurrentUser();

      if (!user) {
        throw new Error("Please sign in first.");
      }

      const allowed = {
        display_name: profile.display_name,
        username: profile.username,
        bio: profile.bio
      };

      Object.keys(allowed).forEach(key => {
        if (allowed[key] === undefined) {
          delete allowed[key];
        }
      });

      if (allowed.username !== undefined) {
        const username = String(allowed.username).trim().toLowerCase();

        if (!/^[a-z0-9_]{3,20}$/.test(username)) {
          throw new Error(
            "Username must be 3–20 characters and use only letters, numbers, or underscores."
          );
        }

        allowed.username = username;
      }

      const { data, error } = await client
        .from("profiles")
        .update(allowed)
        .eq("id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    // Read the signed-in user's profile
    async getMyProfile() {
      const user = await this.getCurrentUser();

      if (!user) {
        throw new Error("Please sign in first.");
      }

      const { data, error } = await client
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      return data;
    },

    // Read the signed-in user's roles
    async getMyRoles() {
      const user = await this.getCurrentUser();

      if (!user) {
        throw new Error("Please sign in first.");
      }

      const { data, error } = await client
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

      if (error) throw error;
      return data.map(item => item.role);
    }
  };

  console.log("TRADEXA application initialized.");
})();
      
