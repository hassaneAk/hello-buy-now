import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Index from "@/pages/Index";

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ toast }));

const HIDDEN_FORM = 'form[action="https://formsubmit.co/livraisonfacilefr@gmail.com"]';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function spySubmit() {
  return vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => {});
}

function fillAndSubmit() {
  const submitSpy = spySubmit();
  render(<Index />);
  fireEvent.change(screen.getByLabelText("Nom complet"), { target: { value: "Client Test" } });
  fireEvent.change(screen.getByLabelText("Adresse email"), { target: { value: "client@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Je suis intéressé." } });
  fireEvent.click(screen.getByRole("button", { name: /^Envoyer$/ }));
  return submitSpy;
}

function hiddenInput(form: HTMLFormElement, name: string) {
  return (form.elements.namedItem(name) as HTMLInputElement).value;
}

describe("Formulaire de contact", () => {
  it("n'envoie rien et avertit quand un champ manque", () => {
    const submitSpy = spySubmit();
    render(<Index />);
    fireEvent.click(screen.getByRole("button", { name: /^Envoyer$/ }));

    expect(submitSpy).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    expect(screen.queryByText("Message envoyé")).toBeNull();
  });

  it("envoie le message à l'adresse du site sans attendre de réponse", () => {
    vi.stubGlobal("fetch", vi.fn());
    const submitSpy = fillAndSubmit();

    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();

    const form = document.querySelector<HTMLFormElement>(HIDDEN_FORM);
    expect(form).not.toBeNull();
    expect(form!.method.toLowerCase()).toBe("post");
    expect(form!.target).toBe("formsubmit-target");
    expect(hiddenInput(form!, "name")).toBe("Client Test");
    expect(hiddenInput(form!, "email")).toBe("client@example.com");
    expect(hiddenInput(form!, "message")).toBe("Je suis intéressé.");
    expect(hiddenInput(form!, "_subject")).toBe("Intérêt pour l'achat du site — de Client Test");
  });

  it("confirme l'envoi et propose un nouvel envoi", () => {
    fillAndSubmit();

    expect(screen.getByText("Message envoyé")).toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Envoyé !" }));

    fireEvent.click(screen.getByRole("button", { name: "Envoyer un autre message" }));
    expect(screen.getByLabelText("Message")).toHaveValue("");
    expect(screen.getByRole("button", { name: /^Envoyer$/ })).toBeInTheDocument();
  });
});
