import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Index from "@/pages/Index";

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ toast }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function submit() {
  render(<Index />);
  fireEvent.change(screen.getByLabelText("Nom complet"), { target: { value: "Client Test" } });
  fireEvent.change(screen.getByLabelText("Adresse email"), { target: { value: "client@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Je suis intéressé." } });
  fireEvent.click(screen.getByRole("button", { name: /^Envoyer$/ }));
}

describe("Formulaire de contact", () => {
  it("libère le bouton après 15 secondes sans réponse et conserve les informations", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    })));
    submit();
    expect(screen.getByRole("button", { name: "Envoi en cours…" })).toBeDisabled();
    await act(async () => { await vi.advanceTimersByTimeAsync(15000); });
    expect(screen.getByRole("button", { name: /^Envoyer$/ })).toBeEnabled();
    expect(screen.getByRole("alert")).toHaveTextContent("après 15 secondes");
    expect(screen.getByLabelText("Message")).toHaveValue("Je suis intéressé.");
  });

  it.each([true, "true"])("efface les champs uniquement après une confirmation %s", async (success) => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success }) });
    vi.stubGlobal("fetch", fetchMock);
    submit();
    await waitFor(() => expect(screen.getByLabelText("Message")).toHaveValue(""));
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Envoyé !" }));
    expect(fetchMock.mock.calls[0][0]).toBe("https://formsubmit.co/ajax/livraisonfacilefr@gmail.com");
  });

  it.each([
    [{ ok: true, status: 200, json: async () => ({ success: "false", message: "This form needs Activation" }) }, "doit être activée"],
    [{ ok: true, status: 200, json: async () => ({ success: "false" }) }, "n’a pas confirmé"],
    [{ ok: false, status: 429 }, "limite temporairement"],
    [{ ok: false, status: 500 }, "indisponible"],
    [{ ok: true, status: 200, json: async () => { throw new SyntaxError("Invalid JSON"); } }, "Impossible de confirmer"],
  ])("ne prétend pas envoyer en cas d’erreur (%s)", async (response, expected) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(expected));
    expect(screen.getByRole("button", { name: /^Envoyer$/ })).toBeEnabled();
    expect(screen.getByLabelText("Message")).toHaveValue("Je suis intéressé.");
    expect(toast).not.toHaveBeenCalledWith(expect.objectContaining({ title: "Envoyé !" }));
  });
});