import Error404TB from "../img/Error404TB.png";

function Error404() {
  return (
    <article className="d-flex justify-content-center align-items-center h-100">
      <img src={Error404TB} alt="Error 404" width={550} className="img-fluid p-4" />
    </article>
  );
}

export default Error404;