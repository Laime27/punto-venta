
const DURACION_SESION_SEGUNDOS = 604800;

export const setToken = (token: string) => {
  document.cookie = `token=${token}; path=/; max-age=${DURACION_SESION_SEGUNDOS}`;
};

export const getToken = () => {
  return document.cookie
    .split("; ")
    .find(row => row.startsWith("token="))
    ?.split("=")[1];
};

export const renovarToken = () => {
  const token = getToken();
  if (token) setToken(token);
};

export const removeToken = () => {
  document.cookie = "token=; path=/; max-age=0";
};