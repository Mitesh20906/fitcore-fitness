import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FaqSection({ items }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <Card key={item.question} className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-base font-semibold leading-snug text-foreground">
              {item.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
