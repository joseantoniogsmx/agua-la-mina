import { get, put } from "./api";

export async function obtenerDashboard() {
    return await get("/dashboard");
}

export async function configurarMetaDiariaGarrafones(metaDiariaGarrafones) {
    return await put("/dashboard/meta", { metaDiariaGarrafones });
}
