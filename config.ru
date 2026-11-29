require "rack"

use Rack::Static,
  urls: [""],
  root: ".",
  index: "index.html"

run lambda { |env|
  path = File.join(".", "index.html")
  if File.exist?(path)
    [200, { "content-type" => "text/html; charset=utf-8" }, [File.read(path)]]
  else
    [404, { "content-type" => "text/plain" }, ["Not Found"]]
  end
}
