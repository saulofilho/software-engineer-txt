require "logger"

class Registry
  @items = {}

  class << self
    def register(key, instance)
      @items[key] = instance
    end

    # fetch avisa quando a chave não existe; [] devolveria nil em silêncio.
    def get(key)
      @items.fetch(key)
    end
  end
end

# Uso do Registry
Registry.register(:logger, Logger.new($stdout))
Registry.get(:logger).info("Registry Pattern funcionando!")
