import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const RECIPIENT = "livraisonfacilefr@gmail.com";
const TARGET = "formsubmit-target";

const Index = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const hiddenFormRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs.", variant: "destructive" });
      return;
    }

    hiddenFormRef.current?.submit();
    setSent(true);
    toast({ title: "Envoyé !", description: "Votre message a bien été transmis." });
  };

  const resetForm = () => {
    setSent(false);
    setName("");
    setEmail("");
    setMessage("");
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
          {sent ? (
            <div className="space-y-3 rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
              <p className="text-lg font-semibold text-foreground">Message envoyé</p>
              <p className="text-sm text-muted-foreground">
                Merci ! Nous avons bien reçu votre message et nous vous répondrons dès que possible.
              </p>
              <Button variant="outline" onClick={resetForm}>
                Envoyer un autre message
              </Button>
            </div>
          ) : (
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
              <Button type="submit" className="w-full" size="lg">
                Envoyer
              </Button>
            </form>
          )}
        </section>

        <footer className="text-center text-xs text-muted-foreground">
          <p>
            Votre message sera envoyé directement à notre boîte de réception.{" "}
            <a
              className="underline"
              href={`mailto:${RECIPIENT}?subject=${encodeURIComponent("Intérêt pour l’achat du site")}&body=${encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\n${message}`)}`}
            >
              Ou écrivez-nous depuis votre messagerie.
            </a>
          </p>
        </footer>
      </article>

      <div aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden">
        <iframe name={TARGET} title="" tabIndex={-1} />
        <form ref={hiddenFormRef} action={`https://formsubmit.co/${RECIPIENT}`} method="POST" target={TARGET}>
          <input type="hidden" name="name" value={name} />
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="message" value={message} />
          <input type="hidden" name="_subject" value={`Intérêt pour l'achat du site — de ${name}`} />
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_template" value="table" />
        </form>
      </div>
    </main>
  );
};

export default Index;
