import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const Index = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    const showError = (description: string) => {
      setSubmissionError(description);
      toast({ title: "Envoi non confirmé", description, variant: "destructive" });
    };
    try {
      const response = await fetch("https://formsubmit.co/ajax/livraisonfacilefr@gmail.com", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Intérêt pour l'achat du site — de ${name}`,
        }),
      });

      if (response.status === 429) {
        showError("FormSubmit limite temporairement les envois. Veuillez patienter quelques minutes avant de réessayer.");
        return;
      }
      if (!response.ok) {
        showError("Le service d’envoi est indisponible. Veuillez réessayer plus tard ou nous écrire directement.");
        return;
      }
      const result = await response.json();
      if (result?.success === true || result?.success === "true") {
        toast({ title: "Envoyé !", description: "FormSubmit a confirmé la prise en charge de votre message." });
        setName("");
        setEmail("");
        setMessage("");
      } else if (typeof result?.message === "string" && /activat/i.test(result.message)) {
        showError("L’adresse de réception doit être activée sur FormSubmit par le propriétaire du site. En attendant, vous pouvez nous écrire directement.");
      } else {
        showError("FormSubmit n’a pas confirmé l’envoi. Veuillez réessayer plus tard ou nous écrire directement.");
      }
    } catch {
      showError(controller.signal.aborted
        ? "Le service d’envoi n’a pas répondu après 15 secondes. L’envoi n’est pas confirmé. Vos informations sont conservées."
        : "Impossible de confirmer l’envoi. Vérifiez votre connexion ou écrivez-nous directement.");
    } finally {
      window.clearTimeout(timeout);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <article className="w-full max-w-lg space-y-8">
        <header className="text-center space-y-3">
          <span className="inline-block rounded-full bg-destructive/10 px-4 py-1 text-sm font-semibold text-destructive tracking-wide uppercase">
            À vendre
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Livraison Facile — Site à vendre
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Vous êtes intéressé par l'acquisition de ce site de livraison ? Remplissez le formulaire ci-dessous pour nous contacter.
          </p>
        </header>

        <section aria-label="Formulaire de contact">
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-lg">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input id="name" placeholder="Votre nom" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Adresse email</Label>
              <Input id="email" type="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" placeholder="Votre message…" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Envoi en cours…" : "Envoyer"}
            </Button>
            {submissionError && (
              <div role="alert" className="space-y-2 text-sm text-destructive">
                <p>{submissionError}</p>
                <a
                  className="underline"
                  href={`mailto:livraisonfacilefr@gmail.com?subject=${encodeURIComponent("Intérêt pour l’achat du site")}&body=${encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\n${message}`)}`}
                >
                  Ouvrir votre messagerie (puis cliquer sur Envoyer)
                </a>
              </div>
            )}
          </form>
        </section>

        <footer className="text-center text-xs text-muted-foreground">
          <p>Votre message sera envoyé directement à notre boîte de réception.</p>
        </footer>
      </article>
    </main>
  );
};

export default Index;
