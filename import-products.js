// =================================
// SWEETTRIP POS - IMPORT PRODUCTS TO SUPABASE
// =================================

import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase
const supabaseUrl = 'https://pmqcegwfucfbwwmwumkk.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtcWNlZ3dmdWNmYnd3bXd1bWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczNTc3NzMsImV4cCI6MjA3MjkzMzc3M30.1oXas_KE7PBq6GyjOkV9lFZaAqQZGlE-8YLCSNgnDjc'

const supabase = createClient(supabaseUrl, supabaseKey)

// Función para limpiar HTML
function cleanHtml(html) {
  if (!html) return null
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()
}

// Función para generar slug
function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-')
}

// Función para generar código de barras único
function generateBarcode() {
  let barcode = ''
  for (let i = 0; i < 12; i++) {
    barcode += Math.floor(Math.random() * 10).toString()
  }
  
  // Calcular dígito de verificación EAN-13
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += parseInt(barcode[i]) * (i % 2 === 0 ? 1 : 3)
  }
  const checksum = (10 - (sum % 10)) % 10
  return barcode + checksum.toString()
}

// Función para validar código de barras
function validateBarcode(barcode) {
  if (!barcode || barcode.length !== 13) return false
  if (!/^\d+$/.test(barcode)) return false
  
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += parseInt(barcode[i]) * (i % 2 === 0 ? 1 : 3)
  }
  const checksum = (10 - (sum % 10)) % 10
  return checksum === parseInt(barcode[12])
}

// Productos del CSV
const products = [
  {
    name: "Carian Dubai Chocolate Bar Pistachio Viral Knafeh Chocolate",
    description: "This 35 gram Dubai chocolate bar treat is not just a sweet indulgence, but a journey to the flavors of the Middle East. Get the chocolate candy for Halloween, Christmas, Thanksgiving and Holiday Season 2025. Great for Gift Shop, Flower Shops, Grocery Store, Gas Stations etc. Distinctive Flavor Fusion: The blend of kadayıf and pistachio with milk chocolate offers an exotic and memorable taste adventure, perfect for those who love exploring new flavors. Luxuriously Smooth Chocolate: Crafted from premium milk chocolate, this delight provides a velvety, indulgent richness that fulfills every chocolate lover's craving. Perfect Gift Option: With its elegant packaging and exceptional flavors, Carian's Dubai Chocolate makes a thoughtful gift, especially for anyone who enjoys global culinary experiences.",
    price: 5.80,
    sku: "carian-dubaco",
    barcode: "8697288521277",
    stock_quantity: 0,
    vendor: "Carian's Bistro Chocolates",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/2674c3c693aeef4e3eb821b4c7081bcc61bc7c6aeee8f69158158a1f91990f78.jpg?v=1760290575"]
  },
  {
    name: "Dubai Chocolate Bite Size Premium Chocolate For Shops",
    description: "Dubai Kataifi Pistachio Exquisite Dubai Chocolate Bites. Get the chocolate candy for Halloween, Christmas, Thanksgiving and Holiday Season 2025. Great for Chocolate Shops, Gift Shops, Waffle Houses, Gas Stations and Shops. Authentic Dubai Chocolate Pistachio Bar: Savor the rich, creamy blend of premium chocolate and pistachio in each Carian's Gourmet Dubai chocolate bar. Each bite brings you the essence of a luxury chocolate Dubai experience. Each chocolate pistachio bar is individually wrapped for freshness, offering a delightful bite-size treat. Dubai pistachio bars make an ideal gift for your loved ones. Carian's Gourmet chocolate Dubai bars are made with top-tier ingredients, including rich pistachio, premium chocolate, and kunafa, offering a gourmet chocolate experience like no other.",
    price: 3.78,
    sku: "CARIANS-MELODI-ONEBITESIZE",
    barcode: "8682320028937",
    stock_quantity: 0,
    vendor: "Carian's Bistro Chocolates",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/79c96e2667b24af67202fe5eb944a2af662f99c370774a4bb4f5414b00beaed2.jpg?v=1760290577"]
  },
  {
    name: "Meito Puko Puku Taiyaki Fish Chocolate, 10ct RED",
    description: "Enjoy this wafer snack that's shaped like a taiyaki or traditional Japanese fish-shaped dessert! Taste the sweet airy chocolate filling as you bite into it. A pack of taiyaki wafer snack with airy chocolate fillings. Made in Japan by Meito. This is a fun addition to your Import Section. *There is an additional fee for thermal and ice when buying meltable products.",
    price: 2.82,
    sku: "7594",
    barcode: "4902757115807",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/ef549cd4dd8311512a9412bda800145666c09360647e1d39b8b7d33c9fbb065d.png?v=1760292463"]
  },
  {
    name: "Airheads Soda - Blue Raspberry, 12oz can, 12ct",
    description: "Airheads Soda - Blue Raspberry, 12oz can, 12ct. Blue-tiful, bubbly chaos in a can. 💙⚡ Ever wonder what would happen if your favorite Blue Raspberry Airhead got zapped by a soda machine during a lightning storm? Boom. Airheads Soda – Blue Raspberry was born. It's fizzy, it's electric, and it's blasting your taste buds into another timeline with every tangy sip. This isn't just another blue drink—it's a vibrant, candy-fueled thrill ride in a 12oz can. Perfectly chilled for your grab-and-go cooler or proudly posted up in your craft soda lineup, this one's for the flavor daredevils and sugar rebels. Sweet, sour, a little unhinged... just like your favorite 2000s cartoon character. 💙 12oz can. 12ct per case. 🔵 It's not just soda—it's an Airhead in liquid form. Hydration who?",
    price: 3.30,
    sku: "35036",
    barcode: "860013906238",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/7fcf3d8bd2bc1bc65e788c2c59a10cf8718a51844c40a68e4f8e092b21687369.jpg?v=1760292461"]
  },
  {
    name: "Takis Fuego 3pk Lollipop w/Chilli Pepper Powder, 6ct",
    description: "Takis Fuego 3pk Lollipop w/Chilli Pepper Powder, 6ct Peg Bag. Hot Lickin' Good: Your Tongue's About to Go on a Field Trip. You thought Takis were wild? Buckle up, sugar cowboy. The Takis Fuego Lollipop 3-Pack just crash-landed on the candy scene—and it's bringing chili pepper powder to the party like it's 2007 and we're still daring our friends to eat Warheads, but hotter... way hotter. Each chamoy-flavored (yeah, we said it) Takis-shaped lollipop is dipped in fiery chili powder that slaps your taste buds with the spice before melting into sweet, tangy, borderline-addictive chaos. It's like your mouth just did the salsa... with gasoline. Brought to you by Vero, the masters of Mexican candy magic, this 6-count peg bag is made to spice up your candy aisle, your snack stash, or your next emotionally questionable late-night craving.",
    price: 3.44,
    sku: "63395",
    barcode: "757528043674",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/c5677b394a8f8f5f7f3c9b7b1dc3079cc2cad65d2f8236ce1af9090bd6d7e808.jpg?v=1760292463"]
  },
  {
    name: "Halloween II Slay All Day Energy Drink, 12ct",
    description: "🔪💥 Halloween II Slay All Day Energy Drink – 12ct Case 💀🍒 He doesn't sleep. He doesn't blink. And apparently... he chugs wild cherry energy drinks. That's right—Michael Myers is back, and this time he's more caffeinated than ever. Introducing the Halloween II Slay All Day Energy Drink, your new fuel for outrunning masked maniacs, carving pumpkins with precision, or just surviving family dinner at Grandma's haunted house. Each 12oz can features your favorite slasher in full silent-stalker mode—because nothing says 'refreshing' like the guy who never says a word. 💀 Wild cherry flavor so bold, it might just resurrect your soul. ⚡️ Packed with energy for long nights of horror movie marathons or actual horror. 🎃 Comes 12 per case—enough to share (or not, we're not judging).",
    price: 3.30,
    sku: "F25-1415",
    barcode: "611508176854",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/92f26fd372243fd659291148c2a52ae3f503c20f8b48d23aa1ddbf98c09dc1f9.jpg?v=1760292465"]
  },
  {
    name: "Hot Wheels Fun Surprise Egg, 24ct Display",
    description: "Rev up your engines and buckle up because we are taking you for a ride with Hot Wheels Fun Surprise Eggs! These bad boys are 24 milk chocolate eggs, each packed with a little Hot Wheels collectible surprise that'll make you feel like a kid again. And no, we're not talking about just any surprise – we're talking about the kind of surprise that comes with a side of vroom vroom. Each egg is decked out with classic Hot Rods on the outside, but it's the chocolate inside that really takes the cake (or the race). Crack it open, and you'll find a Hot Wheels treasure ready to fuel your collection. Perfect for those impulse buys (you know the drill – right by the register), these eggs are the treat for any Hot Wheels fan. So, if you're ready to turbocharge your snack game, grab one of these eggs – because life's too short not to eat chocolate and collect Hot Wheels. Get ready to race into flavor!",
    price: 3.00,
    sku: "7586",
    barcode: "654954252956",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/917780ae9c478c004b11e61c7424e70d023d0f45ec6fae69c7d4c7b73396d17f.jpg?v=1760292467"]
  },
  {
    name: "Parade Cotton Candy 2oz Pink / Blue Tub, 12ct",
    description: "Parade Cotton Candy 2oz Pink / Blue Tub, 12ct. Step right up, sugar fiends! It's time to relive your sticky-fingered carnival dreams—minus the questionable rides and suspiciously angry clowns. Introducing Parade Cotton Candy in a classic tub of pink and blue magic, packed into a 2oz tub of pure nostalgia. This stuff is what happens when unicorns do backflips on clouds made of sugar and fairy floss gets its own Vegas residency. One bite and you're immediately transported back to a world of Ferris wheels, funhouse mirrors, and that one summer your cousin tried to eat five corndogs in a row (spoiler: mistake). This cotton candy tub is big enough to share, but let's be honest—you're not going to. Toss a few on your candy shelves or load up your grab-and-go section; this stuff practically sells itself with a wink and a sugar rush.",
    price: 3.60,
    sku: "1450",
    barcode: "014200612208",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/423f7d8dc4e036f0b723acf6262537a3c123e2e05d56d7285f661136875e51c2.jpg?v=1760292470"]
  },
  {
    name: "ICEE Liquid Center Bubble Gum Display 45ct Box",
    description: "That ICEE gum sounds like a blast! The cherry flavor with that cool ICEE twist is sure to be a hit, especially with bubble gum lovers who want something a little different and refreshing. We can already imagine people grabbing a piece and feeling like they're getting the fun, icy treat of an ICEE in gum form. The individually wrapped 45 pieces in this display box are perfect for impulse buys, and it'll definitely stand out in your shop, with that fun 'cool' vibe. Plus, it's an easy grab for anyone who wants to enjoy a quick, tasty gum break. The Canel's brand is already known for its bold, fun flavors, and this seems like a perfect fit for fans of both gum and nostalgic snacks.",
    price: 0.16,
    sku: "2310",
    barcode: "75079567",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/1012b2840096fa5ec2ebea765ed8657adee1cb0c6c028c687a4396cceff6f0e5.jpg?v=1760292474"]
  },
  {
    name: "Lucas Skwinkles Salsagheti Mango, 12ct",
    description: "Ready to turn up the heat? Introducing Lucas Skwinkles Salsagheti Mango—the perfect combo of sweet, spicy, and tangy that'll leave your taste buds screaming for more! These mango-flavored candy strips are coated with a lip-smacking tamarind sauce that's a flavor bomb of bold, tangy heat. We know, we know—mango + spice? It's like they were meant to be together, and Lucas Skwinkles nailed it. Whether you're a die-hard mango lover or just looking to add some zing to your candy collection, this is the treat that brings the fiesta to your taste buds. And with a 12-count box, your candy shop's shelf just got a whole lot more interesting. Trust us, these won't last long—grab 'em before they're gone!",
    price: 1.00,
    sku: "63398",
    barcode: "706460751406",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/2e7834093e4eca530e96af8f20100c8388ee0eaf62e6ed2490e2d09bae7b5619.jpg?v=1760292477"]
  },
  {
    name: "Mr. Beast Feastables Milk Chocolate Almond 2.1oz, 10ct",
    description: "MrBeast Feastables Milk Chocolate Almond – 2.1oz Bar -10ct Display Box. MrBeast is back with a bar that nuts about flavor—introducing the Feastables Milk Chocolate Almond Bar, now reformulated for maximum melt-in-your-mouth magic and crunch-level satisfaction. This 2.1oz bar pairs silky-smooth milk chocolate with roasted almonds that bring the crunch like a Beast challenge gone sideways. It's rich, nutty, and totally snackable—whether you're watching a giveaway marathon or just dodging responsibilities. Crafted with simple, high-quality ingredients, and packed 10 to a display box for your candy shop shelves, snack station, or emergency stash behind the counter. 💥 Crunchy. Creamy. MrBeast-approved. Get ready to go almond mode.",
    price: 5.30,
    sku: "2080",
    barcode: "850027880105",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/9dc22a0f3abe2821120f117a344119ced313f2695fa6c31213c775f89d7b767d.jpg?v=1760292479"]
  },
  {
    name: "Mr. Beast Feastables Milk Choc PB Crunch 2.1oz, 10ct",
    description: "MrBeast Feastables Milk Chocolate Peanut Butter Crunch – 2.1oz Bar - 10ct Display. Peanut butter lovers, it's time to crunch responsibly. Feast your face on the reformulated MrBeast Feastables Milk Chocolate Peanut Butter Crunch Bar—because what's better than chocolate? Chocolate that brought peanut butter and puffed rice to the party. This 2.1oz bar is a sweet, salty, crunchy, creamy collision of flavor, crafted with simple, high-quality ingredients that won't leave you questioning your life choices (unlike that one time you tried to make a peanut butter smoothie in a Keurig). It's rich, it's smooth, and it's got that crispy crunch that makes your taste buds do backflips. Comes in a 10ct display box perfect for your candy shop shelves, snack stash, or bribing coworkers into doing your least favorite tasks. MrBeast made a candy bar. We made it dangerously craveable.",
    price: 5.30,
    sku: "2088",
    barcode: "850027880730",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/8cbb6c92cc588adcc2b5b252da25a11da07d9e64b3c08159c01e1314b8267ac8.jpg?v=1760292481"]
  },
  {
    name: "Peelerz Gummy Pumpkin 6oz, 12ct",
    description: "🎃 Trick, treat, PEEL. 🎃 Just in time to haunt your shelves—Peelerz Gummy Pumpkins are here to carve out a whole new level of Halloween snacking chaos. This limited edition treat is more than just a candy… it's an experience. Each gummy pumpkin comes with a peelable outer layer—yep, you get to peel the 'skin' off like you're the candy surgeon general—revealing a soft, bouncy, orange-flavored center that's bursting with chewy goodness. It's like nature's fruit, if nature was run by candy-obsessed mad scientists. This is social media gold: peel it, stretch it, squish it, eat it—in that order or your own chaotic way. Either way, your taste buds are going full pumpkin-mode. Perfect for: Halloween party favors, Trick-or-treat jackpot stashes, Peg wall domination (thanks to that hang-ready peg bag), Or honestly, just eating alone while watching spooky movies in October… or June. We don't judge.",
    price: 6.00,
    sku: "F25-3090",
    barcode: "810179081010",
    stock_quantity: 0,
    vendor: "Grandpa Joe's Candy Shop",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/41b455d85a4711c01aadff7dd3ea971bea344a595b44fe37d8de7b3faa642824.jpg?v=1760292482"]
  },
  {
    name: "Snickers Milkshake Sports Cap 350ml (UK)",
    description: "Elevate your inventory with the deliciously unique Twix Milkshake Sports Drink Caps, straight from the UK! Each 350ml bottle captures the classic Twix taste—creamy milk chocolate, gooey caramel, and a subtle biscuit crunch—in a smooth, sippable milkshake. Topped with a convenient sports cap, it's perfect for customers on the move, from gym-goers to snack enthusiasts. This no-added-sugar treat offers guilt-free indulgence with bold flavor, making it a hot pick for your wholesale buyers. Stock up and watch it become a fan favorite! Case Size: 8 x 350ml bottles, Origin: United Kingdom, Perfect For: Convenience stores, vending machines, cafes, and specialty shops",
    price: 6.00,
    sku: "",
    barcode: generateBarcode(),
    stock_quantity: 0,
    vendor: "Worldwide Snacks INC",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/a461722884f5ac5d2db6c994058c693a56017b85fad986f39e43d8a15f26c53d.png?v=1760292633"]
  },
  {
    name: "Coca-Cola 500ml (CHINA): Vanilla",
    description: "500ml x 12 (PRODUCT OF CHINA). Quench thirsts with the iconic taste of Coca-Cola imported straight from China. Our wholesale offering ensures shelves stay stocked with this beloved beverage. Order now to provide customers with the refreshing fizz and classic flavor they crave. *CONSUMER PRODUCTS FROM CHINA ARE LABELED WITH PRODUCTION DATES, NOT EXPIRATION. PLEASE REFER TO THE LABEL FOR PRODUCT SHELF LIFE*",
    price: 5.00,
    sku: "",
    barcode: generateBarcode(),
    stock_quantity: 0,
    vendor: "Worldwide Snacks INC",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/ea7c67e90414f7766ec7e182e21769815da20ced996777c17c6704470c473cf2_b5260a35-96d7-4a9c-bc6a-add62d6df788.png?v=1760292634"]
  },
  {
    name: "Twix Milkshake Sports Cap 350ml (UK)",
    description: "Treat your customers to the iconic Twix experience in a creamy, portable drink! Imported from the UK, these Twix Milkshake Sports Drink Caps deliver the perfect blend of smooth milk chocolate, luscious caramel, and a hint of biscuit flavor—all packed into a 350ml bottle with a handy sports cap. Ideal for on-the-go snacking or a sweet indulgence anytime, this no-added-sugar milkshake appeals to Twix fans and casual sippers alike. A standout addition to your lineup that's sure to grab attention and drive sales! Case Size: 8 x 350ml bottles, Origin: United Kingdom, Perfect For: Convenience stores, cafes, gyms, and specialty retailers. *CONSUMER PRODUCTS FROM EU ARE LABELED WITH PRODUCTION DATES, NOT EXPIRATION. PLEASE REFER TO THE LABEL FOR PRODUCT SHELF LIFE*",
    price: 6.00,
    sku: "",
    barcode: generateBarcode(),
    stock_quantity: 0,
    vendor: "Worldwide Snacks INC",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/15ce29df4dd6d0c54d2f82b48be93fbb343300e5ad48fad4445fa976a8ac625c.png?v=1760292637"]
  },
  {
    name: "Nestle Nescafé Latte: Mocha",
    description: "268ml x 15 (PRODUCT OF CHINA). Indulge in the rich, creamy goodness of Nestlé Nescafé Lattes, now available for both retail and wholesale customers. Sourced from China, these lattes bring an authentic, smooth coffee experience with every sip. Crafted with premium coffee beans and expertly blended with velvety milk powder, each serving offers a perfect balance of bold coffee flavor and creamy texture. Perfect for busy mornings or as an afternoon pick-me-up, these Nescafé Lattes are ideal for retailers looking to expand their beverage offerings, as well as wholesalers seeking a high-quality product for bulk distribution. With convenient packaging and a consistently delicious taste, Nestlé Nescafé Lattes meet the demand for quality instant coffee in both the retail and wholesale markets. *CONSUMER PRODUCTS FROM CHINA ARE LABELED WITH PRODUCTION DATES, NOT EXPIRATION. PLEASE REFER TO NUTRION LABEL FOR PRODUCT SHELF LIFE*",
    price: 4.50,
    sku: "",
    barcode: generateBarcode(),
    stock_quantity: 0,
    vendor: "Worldwide Snacks INC",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/8231c32bab0e1b9f212ea6e6509d8d0ef4f635c0180d3bf88f8eb6aa97c87863.jpg?v=1760292639"]
  },
  {
    name: "Fanta 500ml (CHINA): Green Apple",
    description: "500ml x 12 (PRODUCT OF CHINA). Discover the vibrant flavors of Fanta imported directly from China. Stock up wholesale and infuse your shelves with the zestful taste that customers adore. Elevate your beverage selection with this beloved international favorite. Order now to quench thirsts and delight taste buds alike! *CONSUMER PRODUCTS FROM CHINA ARE LABELED WITH PRODUCTION DATES, NOT EXPIRATION. PLEASE REFER TO THE LABEL FOR PRODUCT SHELF LIFE*",
    price: 5.00,
    sku: "",
    barcode: generateBarcode(),
    stock_quantity: 0,
    vendor: "Worldwide Snacks INC",
    image_urls: ["https://cdn.shopify.com/s/files/1/0955/7111/6310/files/2c3a40cfbc97f9d6b41e53292bcd854f824bd0c99628293a20a07afd2125e576_5f22b528-cb20-4616-8439-e0ea3abdcca6.jpg?v=1760292641"]
  }
]

// Función para importar productos
async function importProducts() {
  console.log('🚀 Iniciando importación de productos...')
  
  let successCount = 0
  let errorCount = 0
  let skippedCount = 0

  for (const product of products) {
    try {
      // Verificar si el producto ya existe por código de barras
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id')
        .eq('barcode', product.barcode)
        .single()

      if (existingProduct) {
        console.log(`⚠️ Producto omitido: ${product.name} (código de barras ya existe)`)
        skippedCount++
        continue
      }

      // Validar código de barras si existe
      if (product.barcode && !validateBarcode(product.barcode)) {
        console.log(`⚠️ Código de barras inválido para ${product.name}, generando uno nuevo...`)
        product.barcode = generateBarcode()
      }

      // Crear el producto (solo con campos que existen en la tabla)
      const productData = {
        name: product.name,
        description: cleanHtml(product.description),
        price: product.price,
        currency: 'USD',
        sku: product.barcode, // SKU = Barcode
        barcode: product.barcode,
        stock_quantity: product.stock_quantity,
        image_urls: product.image_urls || [],
        slug: generateSlug(product.name),
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('products')
        .insert(productData)
        .select()

      if (error) {
        console.error(`❌ Error al importar ${product.name}:`, error.message)
        errorCount++
      } else {
        console.log(`✅ Producto importado: ${product.name}`)
        successCount++
      }

    } catch (error) {
      console.error(`❌ Error inesperado con ${product.name}:`, error.message)
      errorCount++
    }
  }

  console.log('\n📊 Resumen de importación:')
  console.log(`✅ Exitosos: ${successCount}`)
  console.log(`❌ Errores: ${errorCount}`)
  console.log(`⚠️ Omitidos: ${skippedCount}`)
  console.log(`📦 Total procesados: ${products.length}`)
}

// Ejecutar importación
importProducts().catch(console.error)
