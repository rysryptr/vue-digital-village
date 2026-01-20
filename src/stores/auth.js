import Cookies from "js-cookie";
import { defineStore } from "pinia";
import router from "@/router";
import { handleError } from "@/helpers/errorHelper";
import { axiosInstance } from "@/plugins/axios";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null,
    loading: false,
    error: null,
    success: null,
  }),
  getters: {
    token: (state) => Cookies.get("token"),
  },
  actions: {
    async login(credentials) {
      this.loading = true;

      try {
        const response = await axiosInstance.post("/login", credentials);
        const token = response.data.token;
        Cookies.set("token", token);
        this.success = "Login Successful";
        router.push({ name: "dashboard" });
      } catch (error) {
        this.error = handleError(error);
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      this.loading = true;
      try {
        await axiosInstance.post("/logout");

        Cookies.remove("token");

        (this.user = null),
          (this.error = null),
          (this.success = "Logout Successful");

        router.push({ name: "login" });
      } catch (error) {
        this.error = handleError(error);
      } finally {
        this.loading = false;
      }
    },

    async checkAuth() {
      this.loading = true;

      try {
        const response = await axiosInstance.get("/me");

        this.user = response.data.data;
        return this.user;
      } catch (error) {
        if (error.response && error.response.status === 401) {
          this.logout();
        }
      }
      this.loading = false;
    },
  },
});
