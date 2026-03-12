let _token: string | null = null;

export const authToken = {
  get: () => _token,
  set: (t: string | null) => {
    _token = t;
  },
};
