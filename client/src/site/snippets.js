export const snippets = {
  node: `<span class="c-com">// Cobra una tarjeta en cualquier moneda</span>
<span class="c-key">import</span> Payboom <span class="c-key">from</span> <span class="c-str">"@payboom/node"</span>;

<span class="c-key">const</span> pb = <span class="c-key">new</span> <span class="c-fn">Payboom</span>(process.env.<span class="c-var">PAYBOOM_KEY</span>);

<span class="c-key">const</span> charge = <span class="c-key">await</span> pb.charges.<span class="c-fn">create</span>({
  amount: <span class="c-num">4990</span>,            <span class="c-com">// 49,90</span>
  currency: <span class="c-str">"EUR"</span>,
  source: <span class="c-str">"tok_visa_4242"</span>,
  customer: <span class="c-str">"cus_8f3aB2"</span>,
  capture: <span class="c-key">true</span>,
  metadata: { order: <span class="c-str">"ord_001"</span> }
});

console.<span class="c-fn">log</span>(charge.status); <span class="c-com">// "succeeded"</span>`,
  python: `<span class="c-com"># Cobra una tarjeta en cualquier moneda</span>
<span class="c-key">import</span> payboom

payboom.api_key = os.environ[<span class="c-str">"PAYBOOM_KEY"</span>]

charge = payboom.Charge.<span class="c-fn">create</span>(
    amount=<span class="c-num">4990</span>,            <span class="c-com"># 49,90</span>
    currency=<span class="c-str">"EUR"</span>,
    source=<span class="c-str">"tok_visa_4242"</span>,
    customer=<span class="c-str">"cus_8f3aB2"</span>,
    capture=<span class="c-key">True</span>,
    metadata={<span class="c-str">"order"</span>: <span class="c-str">"ord_001"</span>}
)

<span class="c-fn">print</span>(charge.status)  <span class="c-com"># "succeeded"</span>`,
  curl: `<span class="c-com"># Cobra una tarjeta en cualquier moneda</span>
curl https://api.payboom.io/v1/charges \\
  -u <span class="c-var">$PAYBOOM_KEY</span>: \\
  -d amount=<span class="c-num">4990</span> \\
  -d currency=<span class="c-str">EUR</span> \\
  -d source=<span class="c-str">tok_visa_4242</span> \\
  -d customer=<span class="c-str">cus_8f3aB2</span> \\
  -d capture=<span class="c-key">true</span> \\
  -d metadata[order]=<span class="c-str">ord_001</span>`,
}

