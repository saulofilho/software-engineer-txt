# Antes de aplicar DIP: Switch só sabe ligar uma lâmpada.
module Before
  class LightBulb
    def turn_on = puts("Bulb is on")
  end

  class Switch
    def initialize = @bulb = LightBulb.new
    def operate = @bulb.turn_on
  end
end

# Depois de aplicar DIP: Switch depende do contrato (turn_on), e o aparelho o cumpre.
module After
  class LightBulb
    def turn_on = puts("Bulb is on")
  end

  class Fan
    def turn_on = puts("Fan is spinning")
  end

  class Switch
    def initialize(device) = @device = device
    def operate = @device.turn_on
  end
end

Before::Switch.new.operate                   # Bulb is on
After::Switch.new(After::LightBulb.new).operate # Bulb is on
After::Switch.new(After::Fan.new).operate       # Fan is spinning
