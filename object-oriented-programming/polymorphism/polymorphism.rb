class Animal
  def speak
    raise NotImplementedError, "This method should be overridden"
  end
end

class Dog < Animal
  def speak
    "Woof!"
  end
end

class Cat < Animal
  def speak
    "Meow!"
  end
end

# Duck typing: não herda de Animal, mas responde a speak.
class Robot
  def speak
    "Beep!"
  end
end

[Dog.new, Cat.new, Robot.new].each { |thing| puts thing.speak }
# Woof!
# Meow!
# Beep!
